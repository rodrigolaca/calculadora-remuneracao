export type ContractType = 'CLT' | 'PJ';
export type Currency = 'BRL' | 'USD' | 'EUR';

export interface DirectRemuneration {
  monthlySalary: number;
  vacationDaysPerYear: number;
}

export interface IndirectBenefits {
  voucherTransport?: number; // monthly
  voucherMeal?: number; // monthly
  fgts?: boolean; // for CLT
  privatePrevidencePercentage?: number; // % contribution
  privatePrevidenceMatch?: number; // % match
  childcareAllowance?: number; // monthly
  healthPlanValue?: number; // employer cost
  healthPlanEmployeeCost?: number; // employee cost
  stockBonus?: number; // annual
  otherBonusMonthly?: number;
}

export interface DeferredRemuneration {
  stockOptionsValue?: number;
  stockOptionsYearsVesting?: number;
  retentionBonusValue?: number;
  retentionBonusMonths?: number;
  signingBonusValue?: number;
  fgtsMultaPenaltyYears?: number;
}

export interface WorkCosts {
  presentialDaysPerWeek: number;
  transportMonthly?: number;
  extraMealMonthly?: number;
  clothingMonthly?: number;
}

export interface QualitativeFactors {
  scheduleFlexibility: number; // 1-5
  remoteWork: number; // 1-5
  culture: number; // 1-5
  companySize: number; // 1-5
  learningGrowth: number; // 1-5
  workLifeBalance: number; // 1-5
  pros: string[];
  cons: string[];
  commuteDaysPerWeek?: number;
  commuteMinutesDaily?: number;
}

export interface PJSpecific {
  effectiveTaxPercentage: number; // 0-100
  accountingCostMonthly: number;
}

export interface Offer {
  id: string;
  name: string;
  contractType: ContractType;
  currency: Currency;
  createdAt: Date;
  updatedAt: Date;

  directRemuneration: DirectRemuneration;
  indirectBenefits: IndirectBenefits;
  deferredRemuneration: DeferredRemuneration;
  workCosts: WorkCosts;
  qualitativeFactors: QualitativeFactors;
  pjSpecific?: PJSpecific;
}

export interface CalculationResult {
  // Direct calculations
  remuneracaoDireta: number;
  beneficiosIndiretos: number;
  remuneracaoDiferida: number;
  custosTrabalho: number;

  // Tax and net
  impostosTotais: number;
  salarioBrutoAnual: number;
  salarioLiquidoAnual: number;
  salarioLiquidoMensal: number;

  // Liquidity (main metric)
  salarioLiquidoLivreAnual: number;
  salarioLiquidoLivreMensal: number;

  // Commute time
  tempoDeslocamentoAnualHoras: number;
  tempoDeslocamentoAnualDias: number;

  // Qualitative
  scoreQualitativo: number;

  // Components breakdown
  fgtsAnual: number;
  inssAnual: number;
  irpfAnual: number;
  pjTaxesAnual: number;
  pjAccountingCostsAnual: number;

  // Benefits breakdown
  transitVouchersAnual: number;
  mealVouchersAnual: number;
  previdenciaPrivadaAnual: number;
  childcareAllowanceAnual: number;
  healthPlanNetAnual: number;
  stockOptionsAnnualized: number;
  retentionBonusAnnualized: number;
  signingBonusAnnualized: number;
  fgtsMultaAnnualized: number;

  // Lists
  pros: string[];
  cons: string[];
}

export interface ComparisonResult {
  offer1: Offer;
  offer2: Offer;
  result1: CalculationResult;
  result2: CalculationResult;
  
  deltaLiquidoLvre: number;
  percentualLiquidoLivre: number;
  
  deltaBruto: number;
  percentualBruto: number;
  
  deltaLiquido: number;
  percentualLiquido: number;
}
