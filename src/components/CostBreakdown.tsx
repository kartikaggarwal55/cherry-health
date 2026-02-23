import Link from "next/link";

interface CostBreakdownProps {
  negotiatedRate: number;
  medicareRate?: number;
  deductiblePortion: number;
  coinsurancePortion: number;
  insurancePays: number;
  userPays: number;
}

function fmt(n: number) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

export default function CostBreakdown({
  negotiatedRate,
  medicareRate,
  deductiblePortion,
  coinsurancePortion,
  insurancePays,
  userPays,
}: CostBreakdownProps) {
  return (
    <details className="mt-4 group">
      <summary className="text-sm text-red-600 cursor-pointer hover:text-red-700 font-medium list-none flex items-center gap-1">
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
        View cost breakdown
      </summary>

      <div className="mt-3 space-y-2 text-sm">
        {medicareRate != null && medicareRate > 0 && (
          <>
            <div className="flex justify-between text-gray-500">
              <span>Medicare rate</span>
              <span>{fmt(medicareRate)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Estimated negotiated rate</span>
              <span className="font-medium">{fmt(negotiatedRate)}</span>
            </div>
            <div className="text-[11px] text-gray-400 -mt-1">
              Facility multiplier applied &middot;{" "}
              <Link href="/methodology" className="underline hover:text-gray-500">
                How we estimate
              </Link>
            </div>
            <hr className="border-gray-100" />
          </>
        )}
        {(!medicareRate || medicareRate <= 0) && (
          <>
            <div className="flex justify-between text-gray-600">
              <span>Negotiated rate</span>
              <span>{fmt(negotiatedRate)}</span>
            </div>
            <hr className="border-gray-100" />
          </>
        )}
        <div className="flex justify-between text-gray-600">
          <span>Applied to deductible</span>
          <span>{fmt(deductiblePortion)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Your coinsurance</span>
          <span>{fmt(coinsurancePortion)}</span>
        </div>
        <hr className="border-gray-100" />
        <div className="flex justify-between font-semibold text-gray-900">
          <span>You pay</span>
          <span>{fmt(userPays)}</span>
        </div>
        <div className="flex justify-between text-green-600">
          <span>Insurance pays</span>
          <span>{fmt(insurancePays)}</span>
        </div>
      </div>
    </details>
  );
}
