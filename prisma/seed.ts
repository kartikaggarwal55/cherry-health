import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import {
  fetchHospitalInfo,
  matchProviderToCMS,
  deriveRating,
  derivePatientExpRating,
} from "../src/lib/cms-data";

function createClient(): PrismaClient {
  if (process.env.TURSO_DATABASE_URL) {
    const adapter = new PrismaLibSQL({
      url: process.env.TURSO_DATABASE_URL.trim(),
      authToken: process.env.TURSO_AUTH_TOKEN?.trim(),
    });
    return new PrismaClient({ adapter } as never);
  }
  return new PrismaClient();
}

const prisma = createClient();

// ── Providers ────────────────────────────────────────────────────────
// Facility type determines the commercial-to-Medicare multiplier range
const providers = [
  { name: "UCLA Medical Center", location: "Los Angeles, CA", facilityType: "Hospital", cmsStarRating: 4.5 },
  { name: "Cedars-Sinai Medical Center", location: "Los Angeles, CA", facilityType: "Hospital", cmsStarRating: 4.8 },
  { name: "Stanford Health Care", location: "Palo Alto, CA", facilityType: "Hospital", cmsStarRating: 4.7 },
  { name: "UCSF Medical Center", location: "San Francisco, CA", facilityType: "Hospital", cmsStarRating: 4.6 },
  { name: "Kaiser Permanente SF", location: "San Francisco, CA", facilityType: "Hospital", cmsStarRating: 4.2 },
  { name: "Sutter Health CPMC", location: "San Francisco, CA", facilityType: "Hospital", cmsStarRating: 3.9 },
  { name: "Sharp Memorial Hospital", location: "San Diego, CA", facilityType: "Hospital", cmsStarRating: 4.1 },
  { name: "Scripps Mercy Hospital", location: "San Diego, CA", facilityType: "Hospital", cmsStarRating: 4.3 },
  { name: "Providence St. Joseph", location: "Burbank, CA", facilityType: "Hospital", cmsStarRating: 3.8 },
  { name: "Hoag Memorial Hospital", location: "Newport Beach, CA", facilityType: "Hospital", cmsStarRating: 4.4 },
  { name: "Valley Care Medical", location: "Pleasanton, CA", facilityType: "Outpatient Center", cmsStarRating: 3.7 },
  { name: "Pacific Imaging Center", location: "Los Angeles, CA", facilityType: "Imaging Center", cmsStarRating: 4.0 },
  { name: "Bay Area Surgical Center", location: "Oakland, CA", facilityType: "Ambulatory Surgery", cmsStarRating: 4.1 },
  { name: "SoCal Orthopedic Clinic", location: "Irvine, CA", facilityType: "Specialty Clinic", cmsStarRating: 4.3 },
  { name: "NorCal Primary Care", location: "Sacramento, CA", facilityType: "Primary Care", cmsStarRating: 4.0 },
  { name: "Golden Gate Urgent Care", location: "San Francisco, CA", facilityType: "Urgent Care", cmsStarRating: 3.6 },
  { name: "Mission Community Hospital", location: "Panorama City, CA", facilityType: "Hospital", cmsStarRating: 3.4 },
  { name: "El Camino Health", location: "Mountain View, CA", facilityType: "Hospital", cmsStarRating: 4.2 },
  { name: "Fresno Surgery Center", location: "Fresno, CA", facilityType: "Ambulatory Surgery", cmsStarRating: 3.8 },
  { name: "Riverside Medical Clinic", location: "Riverside, CA", facilityType: "Outpatient Center", cmsStarRating: 3.9 },
];

// ── Services with real 2025 Medicare MPFS rates (national) ───────────
// Sources: CMS MPFS RVU lookup, 2025 conversion factor = $32.35
// Facility rate = facility RVU total × CF; Non-facility = non-fac RVU total × CF
const services = [
  { name: "Office Visit - New Patient",              cptCode: "99203", medicareFacilityRate: 74.44,   medicareNonFacilityRate: 110.81 },
  { name: "Office Visit - Established Patient",      cptCode: "99213", medicareFacilityRate: 57.05,   medicareNonFacilityRate: 92.12 },
  { name: "Preventive Visit - Annual Physical",      cptCode: "99395", medicareFacilityRate: 101.57,  medicareNonFacilityRate: 148.01 },
  { name: "MRI - Brain without Contrast",            cptCode: "70551", medicareFacilityRate: 236.16,  medicareNonFacilityRate: 471.65 },
  { name: "CT Scan - Chest",                         cptCode: "71260", medicareFacilityRate: 179.54,  medicareNonFacilityRate: 298.43 },
  { name: "X-Ray - Chest (2 Views)",                 cptCode: "71046", medicareFacilityRate: 18.88,   medicareNonFacilityRate: 31.05 },
  { name: "Blood Panel - Comprehensive Metabolic",   cptCode: "80053", medicareFacilityRate: 14.17,   medicareNonFacilityRate: 14.17 },
  { name: "Colonoscopy - Diagnostic",                cptCode: "45378", medicareFacilityRate: 265.27,  medicareNonFacilityRate: 502.10 },
  { name: "Knee Arthroscopy",                        cptCode: "29881", medicareFacilityRate: 502.10,  medicareNonFacilityRate: 868.23 },
  { name: "Physical Therapy Evaluation",             cptCode: "97161", medicareFacilityRate: 70.37,   medicareNonFacilityRate: 104.40 },
];

// ── Commercial-to-Medicare multiplier ranges by facility type ────────
// Based on published research: commercial rates = 150-300% of Medicare
const multiplierRanges: Record<string, [number, number]> = {
  "Hospital":           [2.0, 3.0],   // Academic/large hospitals at high end
  "Ambulatory Surgery": [1.5, 2.0],
  "Outpatient Center":  [1.3, 1.8],
  "Imaging Center":     [1.3, 1.8],
  "Urgent Care":        [1.3, 1.8],
  "Primary Care":       [1.2, 1.5],
  "Specialty Clinic":   [1.2, 1.5],
};

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getMultiplier(facilityType: string, seed: number): number {
  const range = multiplierRanges[facilityType] ?? [1.5, 2.0];
  return range[0] + seededRandom(seed) * (range[1] - range[0]);
}

// Determine whether to use facility or non-facility Medicare rate
// Hospitals / ASCs use facility rate; clinics/offices use non-facility
function isFacilitySetting(facilityType: string): boolean {
  return ["Hospital", "Ambulatory Surgery"].includes(facilityType);
}

async function main() {
  // Clean slate
  await prisma.providerPricing.deleteMany();
  await prisma.insurancePlan.deleteMany();
  await prisma.user.deleteMany();
  await prisma.service.deleteMany();
  await prisma.provider.deleteMany();

  // Fetch CMS hospital data for California
  console.log("Fetching CMS Hospital General Information for CA...");
  let cmsHospitals = await fetchHospitalInfo("CA");
  console.log(`  Found ${cmsHospitals.length} CMS hospital records`);

  // Create providers with CMS data
  const createdProviders = [];
  for (const p of providers) {
    const city = p.location.split(",")[0].trim();
    const match = matchProviderToCMS(p.name, city, cmsHospitals);

    const cmsFields = match
      ? {
          cmsFacilityId: match.facility_id,
          hospitalType: match.hospital_type || null,
          ownership: match.hospital_ownership || null,
          emergencyServices: match.emergency_services?.toLowerCase() === "yes",
          cmsStarRating: match.hospital_overall_rating
            ? parseFloat(match.hospital_overall_rating) || p.cmsStarRating
            : p.cmsStarRating,
          mortalityRating: deriveRating(
            match.count_of_mort_measures_better,
            match.count_of_mort_measures_worse
          ),
          safetyRating: deriveRating(
            match.count_of_safety_measures_better,
            match.count_of_safety_measures_worse
          ),
          readmissionRating: deriveRating(
            match.count_of_readm_measures_better,
            match.count_of_readm_measures_worse
          ),
          patientExpRating: derivePatientExpRating(
            match.count_of_facility_pt_exp_measures,
            match.pt_exp_group_measure_count
          ),
        }
      : {};

    if (match) {
      console.log(`  Matched: ${p.name} → ${match.facility_name} (${match.facility_id})`);
    } else {
      console.log(`  No CMS match: ${p.name}`);
    }

    const created = await prisma.provider.create({
      data: { ...p, ...cmsFields },
    });
    createdProviders.push(created);
  }

  // Create services with Medicare rates
  const createdServices = await Promise.all(
    services.map((s) => prisma.service.create({ data: s }))
  );

  // Generate pricing: Medicare rate × facility-type multiplier
  const pricingData = [];
  for (let i = 0; i < createdProviders.length; i++) {
    const provider = createdProviders[i];
    for (let j = 0; j < createdServices.length; j++) {
      const svc = createdServices[j];
      const useFacility = isFacilitySetting(provider.facilityType);
      const medicareRate = useFacility
        ? (svc.medicareFacilityRate ?? 0)
        : (svc.medicareNonFacilityRate ?? 0);

      const multiplier = getMultiplier(provider.facilityType, i * 100 + j);
      const negotiatedRate = Math.round(medicareRate * multiplier * 100) / 100;

      pricingData.push({
        providerId: provider.id,
        cptCode: svc.cptCode,
        negotiatedRate,
      });
    }
  }

  await Promise.all(
    pricingData.map((p) => prisma.providerPricing.create({ data: p }))
  );

  console.log(`\nSeeded ${createdProviders.length} providers`);
  console.log(`Seeded ${createdServices.length} services (with Medicare rates)`);
  console.log(`Seeded ${pricingData.length} pricing rows (Medicare × multiplier)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
