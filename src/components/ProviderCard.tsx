import Card from "@/components/ui/Card";
import CostBreakdown from "@/components/CostBreakdown";

interface ProviderData {
  name: string;
  location: string;
  facilityType: string;
  cmsStarRating: number;
  hospitalType?: string | null;
  ownership?: string | null;
  emergencyServices?: boolean;
  mortalityRating?: string | null;
  safetyRating?: string | null;
  readmissionRating?: string | null;
  patientExpRating?: string | null;
}

interface ProviderCardProps {
  provider: ProviderData;
  negotiatedRate: number;
  medicareRate?: number;
  userPays: number;
  deductiblePortion: number;
  coinsurancePortion: number;
  insurancePays: number;
  oopLimitApplied: boolean;
  rank: number;
}

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <div className="flex items-center gap-0.5" title={`${rating} out of 5 stars`}>
      {Array.from({ length: full }).map((_, i) => (
        <span key={`f${i}`} className="text-yellow-400 text-sm">&#9733;</span>
      ))}
      {half && <span className="text-yellow-400 text-sm">&#9733;</span>}
      {Array.from({ length: empty }).map((_, i) => (
        <span key={`e${i}`} className="text-gray-300 text-sm">&#9733;</span>
      ))}
      <span className="ml-1 text-xs text-gray-500">{rating}</span>
    </div>
  );
}

function ratingColor(rating: string | null | undefined, invertForReadmission = false) {
  if (!rating) return "bg-gray-100 text-gray-500";
  const isGood = invertForReadmission
    ? rating === "Below" // lower readmission = better
    : rating === "Above";
  const isBad = invertForReadmission
    ? rating === "Above"
    : rating === "Below";
  if (isGood) return "bg-green-50 text-green-700";
  if (isBad) return "bg-red-50 text-red-700";
  return "bg-gray-100 text-gray-600";
}

function ratingLabel(rating: string | null | undefined) {
  if (!rating) return "N/A";
  if (rating === "Above") return "Above Avg";
  if (rating === "Below") return "Below Avg";
  return "Average";
}

function QualityBadge({
  label,
  rating,
  invert = false,
}: {
  label: string;
  rating: string | null | undefined;
  invert?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded ${ratingColor(rating, invert)}`}
      title={`${label}: ${ratingLabel(rating)}`}
    >
      <span className="text-gray-400">{label}:</span> {ratingLabel(rating)}
    </span>
  );
}

function ownershipLabel(ownership: string | null | undefined): string | null {
  if (!ownership) return null;
  const lower = ownership.toLowerCase();
  if (lower.includes("non-profit") || lower.includes("voluntary")) return "Non-profit";
  if (lower.includes("proprietary")) return "For-profit";
  if (lower.includes("government")) return "Government";
  return ownership.split(" - ")[0];
}

export default function ProviderCard({
  provider,
  negotiatedRate,
  medicareRate,
  userPays,
  deductiblePortion,
  coinsurancePortion,
  insurancePays,
  oopLimitApplied,
  rank,
}: ProviderCardProps) {
  const hasQualityData = provider.mortalityRating || provider.safetyRating || provider.readmissionRating || provider.patientExpRating;
  const ownership = ownershipLabel(provider.ownership);

  return (
    <Card
      className={
        rank === 1
          ? "border-red-200 ring-2 ring-red-100"
          : ""
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {rank === 1 && (
              <span className="text-xs font-medium bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                Best Price
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mt-1">
            {provider.name}
          </h3>
          <p className="text-sm text-gray-500">{provider.location}</p>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
              {provider.facilityType}
            </span>
            <StarRating rating={provider.cmsStarRating} />
            {ownership && (
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">
                {ownership}
              </span>
            )}
            {provider.emergencyServices && (
              <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded font-medium">
                ER
              </span>
            )}
          </div>

          {hasQualityData && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              <QualityBadge label="Mortality" rating={provider.mortalityRating} />
              <QualityBadge label="Safety" rating={provider.safetyRating} />
              <QualityBadge label="Readmission" rating={provider.readmissionRating} invert />
              <QualityBadge label="Experience" rating={provider.patientExpRating} />
            </div>
          )}
        </div>

        <div className="text-right sm:text-right">
          <p className="text-sm text-gray-500">Your estimated cost</p>
          <p className="text-3xl font-bold text-gray-900">
            ${userPays.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          {oopLimitApplied && (
            <p className="text-xs text-green-600 font-medium mt-1">
              OOP limit applied
            </p>
          )}
        </div>
      </div>

      <CostBreakdown
        negotiatedRate={negotiatedRate}
        medicareRate={medicareRate}
        deductiblePortion={deductiblePortion}
        coinsurancePortion={coinsurancePortion}
        insurancePays={insurancePays}
        userPays={userPays}
      />

      {hasQualityData && (
        <details className="mt-3 group">
          <summary className="text-sm text-blue-600 cursor-pointer hover:text-blue-700 font-medium list-none flex items-center gap-1">
            <svg
              className="w-4 h-4 transition-transform group-open:rotate-90"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            View hospital quality data
          </summary>

          <div className="mt-3 space-y-2 text-sm bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between">
              <span className="text-gray-600">CMS Overall Rating</span>
              <span className="font-medium">
                {"★".repeat(Math.round(provider.cmsStarRating))}
                {"☆".repeat(5 - Math.round(provider.cmsStarRating))}
                {" "}({provider.cmsStarRating}/5)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Mortality</span>
              <span className={`font-medium ${provider.mortalityRating === "Above" ? "text-green-600" : provider.mortalityRating === "Below" ? "text-red-600" : "text-gray-600"}`}>
                {provider.mortalityRating === "Same" ? "Same as national average" : provider.mortalityRating === "Above" ? "Above national average" : provider.mortalityRating === "Below" ? "Below national average" : "N/A"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Safety of Care</span>
              <span className={`font-medium ${provider.safetyRating === "Above" ? "text-green-600" : provider.safetyRating === "Below" ? "text-red-600" : "text-gray-600"}`}>
                {provider.safetyRating === "Same" ? "Same as national average" : provider.safetyRating === "Above" ? "Above national average" : provider.safetyRating === "Below" ? "Below national average" : "N/A"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Readmission Rate</span>
              <span className={`font-medium ${provider.readmissionRating === "Below" ? "text-green-600" : provider.readmissionRating === "Above" ? "text-red-600" : "text-gray-600"}`}>
                {provider.readmissionRating === "Same" ? "Same as national average" : provider.readmissionRating === "Below" ? "Below national average (good)" : provider.readmissionRating === "Above" ? "Above national average" : "N/A"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Patient Experience</span>
              <span className={`font-medium ${provider.patientExpRating === "Above" ? "text-green-600" : provider.patientExpRating === "Below" ? "text-red-600" : "text-gray-600"}`}>
                {provider.patientExpRating === "Same" ? "Same as national average" : provider.patientExpRating === "Above" ? "Above national average" : provider.patientExpRating === "Below" ? "Below national average" : "N/A"}
              </span>
            </div>
            {provider.hospitalType && (
              <div className="flex justify-between">
                <span className="text-gray-600">Hospital Type</span>
                <span className="font-medium">{provider.hospitalType}</span>
              </div>
            )}
            {provider.ownership && (
              <div className="flex justify-between">
                <span className="text-gray-600">Ownership</span>
                <span className="font-medium">{provider.ownership}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Emergency Services</span>
              <span className="font-medium">{provider.emergencyServices ? "Yes" : "No"}</span>
            </div>
            <p className="text-xs text-gray-400 pt-2 border-t border-gray-200">
              Source: CMS Hospital Compare (data.cms.gov)
            </p>
          </div>
        </details>
      )}
    </Card>
  );
}
