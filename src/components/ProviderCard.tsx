import Card from "@/components/ui/Card";
import CostBreakdown from "@/components/CostBreakdown";

interface ProviderCardProps {
  provider: {
    name: string;
    location: string;
    facilityType: string;
    cmsStarRating: number;
  };
  negotiatedRate: number;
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

export default function ProviderCard({
  provider,
  negotiatedRate,
  userPays,
  deductiblePortion,
  coinsurancePortion,
  insurancePays,
  oopLimitApplied,
  rank,
}: ProviderCardProps) {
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
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
              {provider.facilityType}
            </span>
            <StarRating rating={provider.cmsStarRating} />
          </div>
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
        deductiblePortion={deductiblePortion}
        coinsurancePortion={coinsurancePortion}
        insurancePays={insurancePays}
        userPays={userPays}
      />
    </Card>
  );
}
