import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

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

const services = [
  { name: "Office Visit - New Patient", cptCode: "99203" },
  { name: "Office Visit - Established Patient", cptCode: "99213" },
  { name: "Preventive Visit - Annual Physical", cptCode: "99395" },
  { name: "MRI - Brain without Contrast", cptCode: "70551" },
  { name: "CT Scan - Chest", cptCode: "71260" },
  { name: "X-Ray - Chest (2 Views)", cptCode: "71046" },
  { name: "Blood Panel - Comprehensive Metabolic", cptCode: "80053" },
  { name: "Colonoscopy - Diagnostic", cptCode: "45378" },
  { name: "Knee Arthroscopy", cptCode: "29881" },
  { name: "Physical Therapy Evaluation", cptCode: "97161" },
];

const baseRates: Record<string, number> = {
  "99203": 250,
  "99213": 150,
  "99395": 300,
  "70551": 1800,
  "71260": 1200,
  "71046": 120,
  "80053": 80,
  "45378": 3500,
  "29881": 6000,
  "97161": 200,
};

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

async function main() {
  await prisma.providerPricing.deleteMany();
  await prisma.insurancePlan.deleteMany();
  await prisma.user.deleteMany();
  await prisma.service.deleteMany();
  await prisma.provider.deleteMany();

  const createdProviders = await Promise.all(
    providers.map((p) => prisma.provider.create({ data: p }))
  );

  const createdServices = await Promise.all(
    services.map((s) => prisma.service.create({ data: s }))
  );

  const pricingData = [];
  for (let i = 0; i < createdProviders.length; i++) {
    for (let j = 0; j < createdServices.length; j++) {
      const base = baseRates[createdServices[j].cptCode];
      const variance = 0.8 + seededRandom(i * 100 + j) * 0.6;
      const negotiatedRate = Math.round(base * variance * 100) / 100;
      pricingData.push({
        providerId: createdProviders[i].id,
        cptCode: createdServices[j].cptCode,
        negotiatedRate,
      });
    }
  }

  await Promise.all(
    pricingData.map((p) => prisma.providerPricing.create({ data: p }))
  );

  console.log(`Seeded ${createdProviders.length} providers`);
  console.log(`Seeded ${createdServices.length} services`);
  console.log(`Seeded ${pricingData.length} pricing rows`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
