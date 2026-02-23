import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromCookie } from "@/lib/auth";

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const plan = await prisma.insurancePlan.findUnique({
    where: { userId: auth.userId },
  });

  return NextResponse.json({ plan });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      carrier,
      planType,
      deductible,
      deductibleRemaining,
      coinsurance,
      oopMax,
      oopRemaining,
    } = body;

    if (
      !carrier ||
      !planType ||
      deductible == null ||
      deductibleRemaining == null ||
      coinsurance == null ||
      oopMax == null ||
      oopRemaining == null
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const plan = await prisma.insurancePlan.upsert({
      where: { userId: auth.userId },
      update: {
        carrier,
        planType,
        deductible: Number(deductible),
        deductibleRemaining: Number(deductibleRemaining),
        coinsurance: Number(coinsurance),
        oopMax: Number(oopMax),
        oopRemaining: Number(oopRemaining),
      },
      create: {
        userId: auth.userId,
        carrier,
        planType,
        deductible: Number(deductible),
        deductibleRemaining: Number(deductibleRemaining),
        coinsurance: Number(coinsurance),
        oopMax: Number(oopMax),
        oopRemaining: Number(oopRemaining),
      },
    });

    return NextResponse.json({ plan });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
