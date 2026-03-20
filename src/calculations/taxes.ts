// Brazilian tax 2024/2025 rates

// INSS - Social Security (monthly)
export const INSS_RATES = [
  { min: 0, max: 1412, rate: 0.075 },
  { min: 1412.01, max: 2666.68, rate: 0.09 },
  { min: 2666.69, max: 4000.03, rate: 0.12 },
  { min: 4000.04, max: 7786.02, rate: 0.14 },
];
export const INSS_CEILING = 7786.02;
export const INSS_MAX_MONTHLY = 1092.84; // ceiling * max rate (approx)

export function calculateINSS(monthlySalary: number): number {
  if (monthlySalary <= 0) return 0;

  let inss = 0;
  for (const bracket of INSS_RATES) {
    if (monthlySalary <= bracket.min) break;
    
    const taxableAmount = Math.min(monthlySalary, bracket.max) - bracket.min;
    inss += taxableAmount * bracket.rate;
  }

  return Math.min(inss, INSS_MAX_MONTHLY);
}

// IRPF - Income Tax (annual, simplified)
// 2025 brackets (monthly equivalent shown for reference)
export const IRPF_BRACKETS = [
  { min: 0, max: 2259.20, rate: 0, deduction: 0 },
  { min: 2259.21, max: 2826.65, rate: 0.075, deduction: 169.44 },
  { min: 2826.66, max: 3751.05, rate: 0.15, deduction: 381.44 },
  { min: 3751.06, max: 4664.68, rate: 0.225, deduction: 662.77 },
  { min: 4664.69, max: Infinity, rate: 0.275, deduction: 896.00 },
];

export function calculateIRPF(monthlyTaxableBase: number): number {
  let irpf = 0;
  for (const bracket of IRPF_BRACKETS) {
    if (monthlyTaxableBase <= bracket.min) break;
    
    if (monthlyTaxableBase <= bracket.max) {
      irpf = monthlyTaxableBase * bracket.rate - bracket.deduction;
      return Math.max(0, irpf);
    }
  }

  return irpf;
}

export function calculateCLTTaxes(monthlyGrossSalary: number, include13th: boolean = true) {
  const monthlySalary = monthlyGrossSalary;
  
  // Monthly taxes
  const inssMonthly = calculateINSS(monthlySalary);
  const taxableBaseMonthly = monthlySalary - inssMonthly;
  const irpfMonthly = calculateIRPF(taxableBaseMonthly);
  
  const netMonthly = monthlySalary - inssMonthly - irpfMonthly;
  const netAnnual = netMonthly * 12;
  
  // 13th salary
  let net13th = 0;
  if (include13th) {
    // 13th is usually taxed differently - simplified
    const inss13th = calculateINSS(monthlySalary);
    const taxableBase13th = monthlySalary - inss13th;
    const irpf13th = calculateIRPF(taxableBase13th);
    net13th = monthlySalary - inss13th - irpf13th;
  }
  
  const totalNetAnnual = netAnnual + net13th;
  
  return {
    inssMonthly,
    inssAnnual: inssMonthly * 12 + calculateINSS(monthlySalary), // 13th INSS
    irpfMonthly,
    irpfAnnual: irpfMonthly * 12 + calculateIRPF(monthlySalary - calculateINSS(monthlySalary)),
    netMonthly,
    net13th,
    netAnnual: totalNetAnnual,
    totalTaxes: monthlySalary * 12 + monthlySalary - totalNetAnnual,
  };
}

export function calculatePJTaxes(
  annualGrossSalary: number,
  effectiveTaxPercentage: number,
  accountingCostMonthly: number
) {
  const taxesPercentage = (annualGrossSalary * effectiveTaxPercentage) / 100;
  const accountingCosts = accountingCostMonthly * 12;
  const totalCosts = taxesPercentage + accountingCosts;
  const netAnnual = annualGrossSalary - totalCosts;

  return {
    taxes: taxesPercentage,
    accountingCosts,
    totalCosts,
    netAnnual,
  };
}
