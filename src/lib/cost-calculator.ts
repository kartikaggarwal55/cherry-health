export interface InsuranceInfo {
  deductible: number;
  deductibleRemaining: number;
  coinsurance: number; // percentage, e.g. 20 means 20%
  oopMax: number;
  oopRemaining: number;
}

export interface CostBreakdown {
  negotiatedRate: number;
  userPays: number;
  deductiblePortion: number;
  coinsurancePortion: number;
  insurancePays: number;
  oopLimitApplied: boolean;
}

export function calculateCost(
  insurance: InsuranceInfo,
  negotiatedRate: number
): CostBreakdown {
  // If OOP max already reached, user pays nothing
  if (insurance.oopRemaining <= 0) {
    return {
      negotiatedRate,
      userPays: 0,
      deductiblePortion: 0,
      coinsurancePortion: 0,
      insurancePays: negotiatedRate,
      oopLimitApplied: true,
    };
  }

  let deductiblePortion: number;
  let coinsurancePortion: number;

  if (insurance.deductibleRemaining >= negotiatedRate) {
    // Entire charge goes toward deductible
    deductiblePortion = negotiatedRate;
    coinsurancePortion = 0;
  } else {
    // Partial deductible + coinsurance on remainder
    deductiblePortion = insurance.deductibleRemaining;
    const remaining = negotiatedRate - deductiblePortion;
    coinsurancePortion =
      Math.round(remaining * (insurance.coinsurance / 100) * 100) / 100;
  }

  let total = deductiblePortion + coinsurancePortion;
  let oopLimitApplied = false;

  if (total > insurance.oopRemaining) {
    total = insurance.oopRemaining;
    oopLimitApplied = true;
    // Re-attribute: deductible first, then coinsurance capped
    if (deductiblePortion > total) {
      deductiblePortion = total;
      coinsurancePortion = 0;
    } else {
      coinsurancePortion = total - deductiblePortion;
    }
  }

  return {
    negotiatedRate,
    userPays: Math.round(total * 100) / 100,
    deductiblePortion: Math.round(deductiblePortion * 100) / 100,
    coinsurancePortion: Math.round(coinsurancePortion * 100) / 100,
    insurancePays: Math.round((negotiatedRate - total) * 100) / 100,
    oopLimitApplied,
  };
}
