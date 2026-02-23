import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthFromCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateCost } from "@/lib/cost-calculator";
import ProviderCard from "@/components/ProviderCard";

interface ResultsPageProps {
  searchParams: Promise<{ cptCode?: string }>;
}

export default async function ResultsPage({ searchParams }: ResultsPageProps) {
  const auth = await getAuthFromCookie();
  if (!auth) redirect("/login");

  const params = await searchParams;
  const cptCode = params.cptCode;

  if (!cptCode) {
    redirect("/dashboard");
  }

  const plan = await prisma.insurancePlan.findUnique({
    where: { userId: auth.userId },
  });

  if (!plan) {
    redirect("/dashboard");
  }

  const service = await prisma.service.findUnique({
    where: { cptCode },
  });

  if (!service) {
    redirect("/dashboard");
  }

  const pricingRows = await prisma.providerPricing.findMany({
    where: { cptCode },
    include: { provider: true },
  });

  // Determine Medicare rate for this service based on provider facility type
  const results = pricingRows
    .map((row) => {
      const isFacility = ["Hospital", "Ambulatory Surgery"].includes(
        row.provider.facilityType
      );
      const medicareRate = isFacility
        ? (service.medicareFacilityRate ?? undefined)
        : (service.medicareNonFacilityRate ?? undefined);

      const breakdown = calculateCost(
        {
          deductible: plan.deductible,
          deductibleRemaining: plan.deductibleRemaining,
          coinsurance: plan.coinsurance,
          oopMax: plan.oopMax,
          oopRemaining: plan.oopRemaining,
        },
        row.negotiatedRate
      );

      return {
        provider: row.provider,
        medicareRate,
        ...breakdown,
      };
    })
    .sort((a, b) => a.userPays - b.userPays);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="text-sm text-red-600 hover:text-red-700 font-medium"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Cost Estimates: {service.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          CPT {service.cptCode} &middot; {results.length} in-network providers
          &middot; Sorted by lowest cost to you
        </p>
        <div className="mt-3 bg-gray-50 rounded-lg px-4 py-3 text-xs text-gray-500">
          <strong>Your plan:</strong> {plan.carrier} {plan.planType} &middot;
          Deductible remaining: $
          {plan.deductibleRemaining.toLocaleString()} &middot; Coinsurance:{" "}
          {plan.coinsurance}% &middot; OOP remaining: $
          {plan.oopRemaining.toLocaleString()}
        </div>
        <p className="mt-2 text-xs text-gray-400">
          Estimates based on Medicare fee schedule &times; facility multiplier.{" "}
          <Link href="/methodology" className="text-red-500 hover:text-red-600 underline">
            How are prices estimated?
          </Link>
        </p>
      </div>

      <div className="space-y-4">
        {results.map((result, index) => (
          <ProviderCard
            key={result.provider.id}
            provider={result.provider}
            negotiatedRate={result.negotiatedRate}
            medicareRate={result.medicareRate}
            userPays={result.userPays}
            deductiblePortion={result.deductiblePortion}
            coinsurancePortion={result.coinsurancePortion}
            insurancePays={result.insurancePays}
            oopLimitApplied={result.oopLimitApplied}
            rank={index + 1}
          />
        ))}
      </div>

      <footer className="mt-12 border-t border-gray-200 pt-6 pb-8">
        <p className="text-xs text-gray-400 text-center">
          These are estimates based on Medicare fee schedules and do not
          guarantee actual costs. Actual charges may vary based on the specific
          services rendered and your plan&apos;s terms. Always verify with your
          insurance provider.{" "}
          <Link href="/methodology" className="underline hover:text-gray-500">
            Learn about our methodology
          </Link>
        </p>
      </footer>
    </div>
  );
}
