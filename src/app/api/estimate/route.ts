import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromCookie } from "@/lib/auth";
import { calculateCost } from "@/lib/cost-calculator";

export async function GET(req: NextRequest) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cptCode = req.nextUrl.searchParams.get("cptCode");
  if (!cptCode) {
    return NextResponse.json(
      { error: "cptCode is required" },
      { status: 400 }
    );
  }

  const plan = await prisma.insurancePlan.findUnique({
    where: { userId: auth.userId },
  });

  if (!plan) {
    return NextResponse.json(
      { error: "Please save your insurance info first" },
      { status: 400 }
    );
  }

  const pricingRows = await prisma.providerPricing.findMany({
    where: { cptCode },
    include: { provider: true, service: true },
    orderBy: { negotiatedRate: "asc" },
  });

  const results = pricingRows.map((row) => {
    const isFacility = ["Hospital", "Ambulatory Surgery"].includes(
      row.provider.facilityType
    );
    const medicareRate = isFacility
      ? row.service.medicareFacilityRate
      : row.service.medicareNonFacilityRate;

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
      provider: {
        id: row.provider.id,
        name: row.provider.name,
        location: row.provider.location,
        facilityType: row.provider.facilityType,
        cmsStarRating: row.provider.cmsStarRating,
        hospitalType: row.provider.hospitalType,
        ownership: row.provider.ownership,
        emergencyServices: row.provider.emergencyServices,
        mortalityRating: row.provider.mortalityRating,
        safetyRating: row.provider.safetyRating,
        readmissionRating: row.provider.readmissionRating,
        patientExpRating: row.provider.patientExpRating,
      },
      service: {
        name: row.service.name,
        cptCode: row.service.cptCode,
      },
      medicareRate,
      ...breakdown,
    };
  });

  results.sort((a, b) => a.userPays - b.userPays);

  return NextResponse.json({ results, insurance: plan });
}
