// CMS Hospital General Information API
// Dataset: xubh-q36u (Hospital General Information)
// Docs: https://data.cms.gov/provider-data/

const CMS_API_BASE =
  "https://data.cms.gov/provider-data/api/1/datastore/query/xubh-q36u/0";

export interface CMSHospital {
  facility_id: string;
  facility_name: string;
  citytown: string;
  state: string;
  hospital_type: string;
  hospital_ownership: string;
  emergency_services: string;
  hospital_overall_rating: string;
  // Mortality measure counts
  count_of_mort_measures_better: string;
  count_of_mort_measures_no_different: string;
  count_of_mort_measures_worse: string;
  // Safety measure counts
  count_of_safety_measures_better: string;
  count_of_safety_measures_no_different: string;
  count_of_safety_measures_worse: string;
  // Readmission measure counts
  count_of_readm_measures_better: string;
  count_of_readm_measures_no_different: string;
  count_of_readm_measures_worse: string;
  // Patient experience measure counts
  count_of_facility_pt_exp_measures: string;
  pt_exp_group_measure_count: string;
}

export async function fetchHospitalInfo(
  state: string
): Promise<CMSHospital[]> {
  const body = {
    conditions: [
      {
        resource: "t",
        property: "state",
        value: state,
        operator: "=",
      },
    ],
    limit: 500,
  };

  const res = await fetch(CMS_API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.error(`CMS API error: ${res.status} ${res.statusText}`);
    return [];
  }

  const data = await res.json();
  return (data.results ?? []) as CMSHospital[];
}

// Normalize name for comparison: lowercase, strip common suffixes, trim
function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.,\-']/g, "")
    .replace(
      /\b(medical center|hospital|health care|healthcare|health system|health)\b/g,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();
}

export function matchProviderToCMS(
  providerName: string,
  providerCity: string,
  cmsHospitals: CMSHospital[]
): CMSHospital | null {
  const normProvider = normalize(providerName);
  const cityLower = (providerCity || "").toLowerCase().trim();

  // First pass: look for strong substring match in same city
  for (const h of cmsHospitals) {
    if ((h.citytown || "").toLowerCase() !== cityLower) continue;
    const normCMS = normalize(h.facility_name);
    if (normCMS.includes(normProvider) || normProvider.includes(normCMS)) {
      return h;
    }
  }

  // Second pass: check if key words overlap in the same city
  for (const h of cmsHospitals) {
    if ((h.citytown || "").toLowerCase() !== cityLower) continue;
    const providerWords = normProvider.split(" ").filter((w) => w.length > 2);
    const cmsWords = normalize(h.facility_name)
      .split(" ")
      .filter((w) => w.length > 2);
    const overlap = providerWords.filter((w) => cmsWords.includes(w));
    if (overlap.length >= 2) {
      return h;
    }
  }

  return null;
}

// Derive a rating from CMS measure counts:
// If more "better" measures → "Above"
// If more "worse" measures → "Below"
// Otherwise → "Same"
export function deriveRating(
  better: string | undefined,
  worse: string | undefined
): string | null {
  const b = parseInt(better || "0", 10) || 0;
  const w = parseInt(worse || "0", 10) || 0;
  if (b > w) return "Above";
  if (w > b) return "Below";
  return "Same";
}

// For patient experience, compare facility measure count to group count
// If facility has more measures than half the group → above average
export function derivePatientExpRating(
  facilityCount: string | undefined,
  groupCount: string | undefined
): string | null {
  const f = parseInt(facilityCount || "0", 10) || 0;
  const g = parseInt(groupCount || "0", 10) || 0;
  if (g === 0) return null;
  const ratio = f / g;
  if (ratio >= 0.85) return "Above";
  if (ratio >= 0.6) return "Same";
  return "Below";
}
