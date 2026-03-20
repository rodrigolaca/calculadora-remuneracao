import type { Offer, CalculationResult } from '../types/offer';
import { calculateCLTTaxes, calculatePJTaxes } from './taxes';

export function calculateOffer(offer: Offer): CalculationResult {
  // 1. REMUNERAÇÃO DIRETA
  const remuneracaoDireta = calculateDirectRemuneration(offer);

  // 2. BENEFÍCIOS INDIRETOS
  const beneficiosIndiretos = calculateIndirectBenefits(offer);

  // 3. REMUNERAÇÃO DIFERIDA
  const remuneracaoDiferida = calculateDeferredRemuneration(offer);

  // 4. SALÁRIO BRUTO ANUAL
  const salarioBrutoAnual = remuneracaoDireta + beneficiosIndiretos + remuneracaoDiferida;

  // 5. IMPOSTOS
  const {
    taxes: totalTaxes,
    inssAnnual,
    irpfAnnual,
    netAnnual: salarioLiquidoAnual,
    netMonthly: salarioLiquidoMensal,
  } = offer.contractType === 'CLT'
    ? calculateCLTTaxAndNet(offer, remuneracaoDireta)
    : calculatePJTaxAndNet(offer, salarioBrutoAnual);

  // 6. CUSTOS DO TRABALHO
  const custosTrabalho = calculateWorkCosts(offer);

  // 7. REMUNERAÇÃO LÍQUIDA LIVRE (com liquidez)
  const {
    salarioLiquidoLivreAnual,
    salarioLiquidoLivreMensal,
  } = calculateFreeLiquidNetSalary(offer, salarioLiquidoMensal);

  // 8. TEMPO DE DESLOCAMENTO
  const { tempoDeslocamentoAnualHoras, tempoDeslocamentoAnualDias } = calculateCommuteTime(offer);

  // 9. SCORE QUALITATIVO
  const scoreQualitativo = calculateQualitativeScore(offer);

  // Detailed breakdown
  const benefitsBreakdown = getBenefitsBreakdown(offer);
  const fgtsData = calculateFGTS(offer);
  const pjData = offer.contractType === 'PJ' && offer.pjSpecific
    ? calculatePJTaxes(salarioBrutoAnual, offer.pjSpecific.effectiveTaxPercentage, offer.pjSpecific.accountingCostMonthly)
    : null;

  return {
    // Main aggregates
    remuneracaoDireta,
    beneficiosIndiretos,
    remuneracaoDiferida,
    custosTrabalho,

    impostosTotais: totalTaxes,
    salarioBrutoAnual,
    salarioLiquidoAnual,
    salarioLiquidoMensal,

    salarioLiquidoLivreAnual,
    salarioLiquidoLivreMensal,

    tempoDeslocamentoAnualHoras,
    tempoDeslocamentoAnualDias,

    scoreQualitativo,

    // Breakdown
    fgtsAnual: fgtsData.fgtsAnual,
    inssAnual: inssAnnual || 0,
    irpfAnual: irpfAnnual || 0,
    pjTaxesAnual: pjData?.taxes || 0,
    pjAccountingCostsAnual: pjData?.accountingCosts || 0,

    transitVouchersAnual: benefitsBreakdown.transitVouchersAnual,
    mealVouchersAnual: benefitsBreakdown.mealVouchersAnual,
    previdenciaPrivadaAnual: benefitsBreakdown.previdenciaPrivadaAnual,
    childcareAllowanceAnual: benefitsBreakdown.childcareAllowanceAnual,
    healthPlanNetAnual: benefitsBreakdown.healthPlanNetAnual,
    stockOptionsAnnualized: benefitsBreakdown.stockOptionsAnnualized,
    retentionBonusAnnualized: benefitsBreakdown.retentionBonusAnnualized,
    signingBonusAnnualized: benefitsBreakdown.signingBonusAnnualized,
    fgtsMultaAnnualized: benefitsBreakdown.fgtsMultaAnnualized,

    // Qualitative
    pros: offer.qualitativeFactors.pros,
    cons: offer.qualitativeFactors.cons,
  };
}

function calculateDirectRemuneration(offer: Offer): number {
  const { monthlySalary, vacationDaysPerYear } = offer.directRemuneration;
  const mesesTrabalhados = 12 - vacationDaysPerYear / 30;

  if (offer.contractType === 'CLT') {
    // 13 + férias + 1/3 = 13.33 salários
    return monthlySalary * 12 + monthlySalary + monthlySalary / 3;
  } else {
    // PJ: só meses trabalhados
    return monthlySalary * mesesTrabalhados;
  }
}

function calculateIndirectBenefits(offer: Offer): number {
  const b = offer.indirectBenefits;
  let total = 0;

  if (b.voucherTransport) total += b.voucherTransport * 12;
  if (b.voucherMeal) total += b.voucherMeal * 12;

  if (b.privatePrevidencePercentage && offer.contractType === 'CLT') {
    const monthlySalary = offer.directRemuneration.monthlySalary;
    const contribution = monthlySalary * (b.privatePrevidencePercentage / 100);
    const match = (b.privatePrevidenceMatch || 0) * contribution;
    total += (contribution + match) * 12;
  }

  if (b.childcareAllowance) total += b.childcareAllowance * 12;

  if (b.healthPlanValue && b.healthPlanEmployeeCost) {
    total += (b.healthPlanValue - b.healthPlanEmployeeCost) * 12;
  }

  if (b.stockBonus) total += b.stockBonus;
  if (b.otherBonusMonthly) total += b.otherBonusMonthly * 12;

  // FGTS for CLT
  if (b.fgts && offer.contractType === 'CLT') {
    const monthlySalary = offer.directRemuneration.monthlySalary;
    total += monthlySalary * 0.08 * 13;
  }

  return total;
}

function calculateDeferredRemuneration(offer: Offer): number {
  const d = offer.deferredRemuneration;
  let total = 0;

  if (d.stockOptionsValue && d.stockOptionsYearsVesting) {
    total += d.stockOptionsValue / d.stockOptionsYearsVesting;
  }

  if (d.retentionBonusValue && d.retentionBonusMonths) {
    total += (d.retentionBonusValue / d.retentionBonusMonths) * 12;
  }

  if (d.signingBonusValue) {
    total += d.signingBonusValue;
  }

  if (d.fgtsMultaPenaltyYears && offer.contractType === 'CLT') {
    const monthlySalary = offer.directRemuneration.monthlySalary;
    const fgtsAccumulated = monthlySalary * 0.08 * 13 * d.fgtsMultaPenaltyYears;
    const multa = fgtsAccumulated * 0.4;
    total += multa / d.fgtsMultaPenaltyYears;
  }

  return total;
}

function calculateWorkCosts(offer: Offer): number {
  const w = offer.workCosts;
  let monthlyTotal = 0;

  if (w.transportMonthly) monthlyTotal += w.transportMonthly;
  if (w.extraMealMonthly) monthlyTotal += w.extraMealMonthly;
  if (w.clothingMonthly) monthlyTotal += w.clothingMonthly;

  return monthlyTotal * 12;
}

function calculateCommuteTime(offer: Offer): { tempoDeslocamentoAnualHoras: number; tempoDeslocamentoAnualDias: number } {
  const q = offer.qualitativeFactors;
  const dailyMinutes = (q.commuteDaysPerWeek || 0) * (q.commuteMinutesDaily || 0);
  const weeklyMinutes = dailyMinutes;
  const annualMinutes = weeklyMinutes * 52;
  const annualHours = annualMinutes / 60;
  const annualDays = annualHours / 8;

  return {
    tempoDeslocamentoAnualHoras: annualHours,
    tempoDeslocamentoAnualDias: annualDays,
  };
}

function calculateQualitativeScore(offer: Offer): number {
  const q = offer.qualitativeFactors;
  const scores = [
    q.scheduleFlexibility,
    q.remoteWork,
    q.culture,
    q.companySize,
    q.learningGrowth,
    q.workLifeBalance,
  ];
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

function calculateCLTTaxAndNet(offer: Offer, directRemuneration: number) {
  const monthlySalary = offer.directRemuneration.monthlySalary;
  const cltTaxes = calculateCLTTaxes(monthlySalary, true);

  // Aggregate
  const inssAnnual = monthlySalary * 12 * 0.08; // Simplified
  // ... detailed calculation would use the taxes module

  return {
    taxes: directRemuneration - cltTaxes.netAnnual,
    inssAnnual,
    irpfAnnual: cltTaxes.irpfAnnual,
    netAnnual: cltTaxes.netAnnual,
    netMonthly: cltTaxes.netMonthly,
  };
}

function calculatePJTaxAndNet(offer: Offer, grossAnnual: number) {
  if (!offer.pjSpecific) {
    return { taxes: 0, inssAnnual: 0, irpfAnnual: 0, netAnnual: grossAnnual, netMonthly: grossAnnual / 12 };
  }

  const pjTaxes = calculatePJTaxes(
    grossAnnual,
    offer.pjSpecific.effectiveTaxPercentage,
    offer.pjSpecific.accountingCostMonthly
  );

  return {
    taxes: pjTaxes.totalCosts,
    inssAnnual: 0,
    irpfAnnual: pjTaxes.taxes,
    netAnnual: pjTaxes.netAnnual,
    netMonthly: pjTaxes.netAnnual / 12,
  };
}

function calculateFreeLiquidNetSalary(
  offer: Offer,
  netMonthlySalary: number
): { salarioLiquidoLivreAnual: number; salarioLiquidoLivreMensal: number } {
  // Free liquid = only immediately usable money
  
  let annualFree = netMonthlySalary * 12;

  // Add recurring benefits
  if (offer.indirectBenefits.voucherTransport) {
    annualFree += offer.indirectBenefits.voucherTransport * 12;
  }
  if (offer.indirectBenefits.voucherMeal) {
    annualFree += offer.indirectBenefits.voucherMeal * 12;
  }

  // Add short-term bonus if provided
  if (offer.indirectBenefits.stockBonus) {
    annualFree += offer.indirectBenefits.stockBonus;
  }

  // 13º salary contribution (high liquidity)
  annualFree += netMonthlySalary;

  return {
    salarioLiquidoLivreAnual: annualFree,
    salarioLiquidoLivreMensal: annualFree / 12,
  };
}

function calculateFGTS(offer: Offer) {
  let fgtsAnual = 0;
  if (offer.contractType === 'CLT' && offer.indirectBenefits.fgts) {
    const monthlySalary = offer.directRemuneration.monthlySalary;
    fgtsAnual = monthlySalary * 0.08 * 13;
  }
  return { fgtsAnual };
}

function getBenefitsBreakdown(offer: Offer) {
  const b = offer.indirectBenefits;
  const d = offer.deferredRemuneration;

  return {
    transitVouchersAnual: (b.voucherTransport || 0) * 12,
    mealVouchersAnual: (b.voucherMeal || 0) * 12,
    previdenciaPrivadaAnual: calculatePrevidenciaPrivada(offer),
    childcareAllowanceAnual: (b.childcareAllowance || 0) * 12,
    healthPlanNetAnual: ((b.healthPlanValue || 0) - (b.healthPlanEmployeeCost || 0)) * 12,
    stockOptionsAnnualized: d.stockOptionsValue && d.stockOptionsYearsVesting
      ? d.stockOptionsValue / d.stockOptionsYearsVesting
      : 0,
    retentionBonusAnnualized: d.retentionBonusValue && d.retentionBonusMonths
      ? (d.retentionBonusValue / d.retentionBonusMonths) * 12
      : 0,
    signingBonusAnnualized: d.signingBonusValue || 0,
    fgtsMultaAnnualized: calculateFGTSMulta(offer),
  };
}

function calculatePrevidenciaPrivada(offer: Offer): number {
  if (!offer.indirectBenefits.privatePrevidencePercentage) return 0;
  
  const monthlySalary = offer.directRemuneration.monthlySalary;
  const contribution = monthlySalary * (offer.indirectBenefits.privatePrevidencePercentage / 100);
  const match = (offer.indirectBenefits.privatePrevidenceMatch || 0) * contribution;
  
  return (contribution + match) * 12;
}

function calculateFGTSMulta(offer: Offer): number {
  if (!offer.deferredRemuneration.fgtsMultaPenaltyYears) return 0;
  
  const monthlySalary = offer.directRemuneration.monthlySalary;
  const fgtsAccumulated = monthlySalary * 0.08 * 13 * offer.deferredRemuneration.fgtsMultaPenaltyYears;
  const multa = fgtsAccumulated * 0.4;
  
  return multa / offer.deferredRemuneration.fgtsMultaPenaltyYears;
}
