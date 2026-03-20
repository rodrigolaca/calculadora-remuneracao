import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Offer } from '../types/offer';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

interface OfferFormProps {
  initialOffer?: Offer | null;
  onSubmit: (offer: Offer) => void;
  onCancel: () => void;
}

type FormStep = 'basic' | 'direct' | 'benefits' | 'deferred' | 'work' | 'qualitative' | 'pj';
type Currency = 'BRL' | 'USD' | 'EUR';

const INFO_TOOLTIPS = {
  monthlySalary: "Valor do salário bruto mensal da posição",
  vacationDaysPerYear: "Dias de férias por ano (CLT fixo em 30 dias)",
  voucherTransport: "Valor mensal do vale transporte",
  voucherMeal: "Valor mensal do vale refeição",
  fgts: "Fundo de Garantia do Tempo de Serviço (obrigatório para CLT)",
  privatePrevidencePercentage: "Percentual que você contribui",
  privatePrevidenceMatch: "Percentual que a empresa contribui",
  childcareAllowance: "Auxílio para creche/daycare",
  healthPlanValue: "Valor do plano de saúde custeado pela empresa",
  dentalInsurance: "Seguro odontológico custeado pela empresa",
  signingBonus: "Bônus recebido ao assinar o contrato",
  cashBonus: "Bônus em dinheiro (geralmente anual)",
  equityBonus: "Bônus em ações da empresa",
  stockOptions: "Opções de compra de ações com vesting",
  retentionBonus: "Bônus para manter você na empresa",
};

export default function OfferForm({ initialOffer, onSubmit, onCancel }: OfferFormProps) {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState<FormStep>('basic');
  const contractTypeRef = (initialOffer?.contractType || 'CLT') as 'CLT' | 'PJ';
  const [formData, setFormData] = useState({
    name: initialOffer?.name || '',
    contractType: contractTypeRef,
    currency: (initialOffer?.currency || 'BRL') as Currency,
    monthlySalary: initialOffer?.directRemuneration.monthlySalary || 0,
    monthlySalaryCurrency: (initialOffer?.currency || 'BRL') as Currency,
    vacationDaysPerYear: initialOffer?.directRemuneration.vacationDaysPerYear !== undefined ? initialOffer.directRemuneration.vacationDaysPerYear : (contractTypeRef === 'CLT' ? 30 : 20),
    voucherTransport: initialOffer?.indirectBenefits.voucherTransport || 0,
    voucherTransportCurrency: (initialOffer?.currency || 'BRL') as Currency,
    voucherMeal: initialOffer?.indirectBenefits.voucherMeal || 0,
    voucherMealCurrency: (initialOffer?.currency || 'BRL') as Currency,
    fgts: contractTypeRef === 'CLT' ? (initialOffer?.indirectBenefits.fgts ?? true) : false,
    privatePrevidencePercentage: initialOffer?.indirectBenefits.privatePrevidencePercentage || 0,
    privatePrevidenceMatch: initialOffer?.indirectBenefits.privatePrevidenceMatch || 0,
    childcareAllowance: initialOffer?.indirectBenefits.childcareAllowance || 0,
    childcareAllowanceCurrency: (initialOffer?.currency || 'BRL') as Currency,
    healthPlanValue: initialOffer?.indirectBenefits.healthPlanValue || 0,
    healthPlanValueCurrency: (initialOffer?.currency || 'BRL') as Currency,
    healthPlanEmployeeCost: initialOffer?.indirectBenefits.healthPlanEmployeeCost || 0,
    dentalInsurance: 0,
    dentalInsuranceCurrency: (initialOffer?.currency || 'BRL') as Currency,
    signingBonusValue: initialOffer?.deferredRemuneration.signingBonusValue || 0,
    signingBonusValueCurrency: (initialOffer?.currency || 'BRL') as Currency,
    cashBonusValue: 0,
    cashBonusValueCurrency: (initialOffer?.currency || 'BRL') as Currency,
    equityBonusValue: 0,
    equityBonusValueCurrency: (initialOffer?.currency || 'BRL') as Currency,
    stockOptionsValue: initialOffer?.deferredRemuneration.stockOptionsValue || 0,
    stockOptionsValueCurrency: (initialOffer?.currency || 'BRL') as Currency,
    stockOptionsYearsVesting: initialOffer?.deferredRemuneration.stockOptionsYearsVesting || 0,
    retentionBonusValue: initialOffer?.deferredRemuneration.retentionBonusValue || 0,
    retentionBonusValueCurrency: (initialOffer?.currency || 'BRL') as Currency,
    retentionBonusMonths: initialOffer?.deferredRemuneration.retentionBonusMonths || 0,
    // fgtsMultaPenaltyYears: initialOffer?.deferredRemuneration.fgtsMultaPenaltyYears || 0, // Commented out - not needed
    presentialDaysPerWeek: initialOffer?.workCosts.presentialDaysPerWeek || 5,
    transportMonthly: initialOffer?.workCosts.transportMonthly || 0,
    transportMonthlyCurrency: (initialOffer?.currency || 'BRL') as Currency,
    extraMealMonthly: initialOffer?.workCosts.extraMealMonthly || 0,
    extraMealMonthlyCurrency: (initialOffer?.currency || 'BRL') as Currency,
    clothingMonthly: initialOffer?.workCosts.clothingMonthly || 0,
    clothingMonthlyCurrency: (initialOffer?.currency || 'BRL') as Currency,
    scheduleFlexibility: initialOffer?.qualitativeFactors.scheduleFlexibility || 3,
    remoteWork: initialOffer?.qualitativeFactors.remoteWork || 3,
    culture: initialOffer?.qualitativeFactors.culture || 3,
    companySize: initialOffer?.qualitativeFactors.companySize || 3,
    learningGrowth: initialOffer?.qualitativeFactors.learningGrowth || 3,
    workLifeBalance: initialOffer?.qualitativeFactors.workLifeBalance || 3,
    selectedPros: [] as string[],
    selectedCons: [] as string[],
    otherPros: '',
    otherCons: '',
    commuteDaysPerWeek: initialOffer?.qualitativeFactors.commuteDaysPerWeek || 0,
    commuteMinutesDaily: initialOffer?.qualitativeFactors.commuteMinutesDaily || 0,
    effectiveTaxPercentage: initialOffer?.pjSpecific?.effectiveTaxPercentage || 20,
    accountingCostMonthly: initialOffer?.pjSpecific?.accountingCostMonthly || 0,
    accountingCostMonthlyCurrency: (initialOffer?.currency || 'BRL') as Currency,
  });

  // Auto-set FGTS when contractType changes to CLT
  useEffect(() => {
    if (formData.contractType === 'CLT' && !formData.fgts) {
      setFormData(prev => ({ ...prev, fgts: true }));
    }
  }, [formData.contractType]);

  const steps: { id: FormStep; label: string; icon: string }[] = [
    { id: 'basic', label: t('offer.name'), icon: '📋' },
    { id: 'direct', label: t('remuneration.direct'), icon: '💰' },
    { id: 'benefits', label: t('remuneration.indirect'), icon: '🎁' },
    ...(formData.contractType === 'CLT' ? [{ id: 'deferred' as FormStep, label: t('remuneration.deferred'), icon: '⏰' }] : []),
    { id: 'work', label: t('workCosts.title'), icon: '🚗' },
    { id: 'qualitative', label: t('qualitative.title'), icon: '⭐' },
    ...(formData.contractType === 'PJ' ? [{ id: 'pj' as FormStep, label: 'PJ', icon: '🏢' }] : []),
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const inputValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    // Convert number fields properly, without forcing re-render on every keystroke
    let finalValue: any = inputValue;
    if (type === 'number') {
      finalValue = value === '' ? 0 : Number(value);
    }

    setFormData(prev => {
      const updated = {
        ...prev,
        [name]: finalValue,
      };

      // Auto-set FGTS for CLT when contract type changes
      if (name === 'contractType' && value === 'CLT') {
        updated.fgts = true;
      }

      return updated;
    });
  };

  const handleProConToggle = (type: 'pro' | 'con', value: string) => {
    if (type === 'pro') {
      setFormData(prev => ({
        ...prev,
        selectedPros: prev.selectedPros.includes(value)
          ? prev.selectedPros.filter(p => p !== value)
          : [...prev.selectedPros, value],
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        selectedCons: prev.selectedCons.includes(value)
          ? prev.selectedCons.filter(c => c !== value)
          : [...prev.selectedCons, value],
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const allPros = [
      ...formData.selectedPros,
      ...(formData.otherPros.trim() ? [formData.otherPros.trim()] : []),
    ];
    
    const allCons = [
      ...formData.selectedCons,
      ...(formData.otherCons.trim() ? [formData.otherCons.trim()] : []),
    ];

    const newOffer: Offer = {
      id: initialOffer?.id || generateId(),
      name: formData.name,
      contractType: formData.contractType,
      currency: formData.currency,
      createdAt: initialOffer?.createdAt || new Date(),
      updatedAt: new Date(),
      directRemuneration: {
        monthlySalary: formData.monthlySalary,
        vacationDaysPerYear: formData.vacationDaysPerYear,
      },
      indirectBenefits: {
        voucherTransport: formData.voucherTransport || undefined,
        voucherMeal: formData.voucherMeal || undefined,
        fgts: formData.fgts,
        privatePrevidencePercentage: formData.privatePrevidencePercentage || undefined,
        privatePrevidenceMatch: formData.privatePrevidenceMatch || undefined,
        childcareAllowance: formData.childcareAllowance || undefined,
        healthPlanValue: formData.healthPlanValue || undefined,
        healthPlanEmployeeCost: formData.healthPlanEmployeeCost || undefined,
      },
      deferredRemuneration: {
        stockOptionsValue: formData.stockOptionsValue || undefined,
        stockOptionsYearsVesting: formData.stockOptionsYearsVesting || undefined,
        retentionBonusValue: formData.retentionBonusValue || undefined,
        retentionBonusMonths: formData.retentionBonusMonths || undefined,
        signingBonusValue: formData.signingBonusValue || undefined,
        fgtsMultaPenaltyYears: formData.fgtsMultaPenaltyYears || undefined,
      },
      workCosts: {
        presentialDaysPerWeek: formData.presentialDaysPerWeek,
        transportMonthly: formData.transportMonthly || undefined,
        extraMealMonthly: formData.extraMealMonthly || undefined,
        clothingMonthly: formData.clothingMonthly || undefined,
      },
      qualitativeFactors: {
        scheduleFlexibility: formData.scheduleFlexibility,
        remoteWork: formData.remoteWork,
        culture: formData.culture,
        companySize: formData.companySize,
        learningGrowth: formData.learningGrowth,
        workLifeBalance: formData.workLifeBalance,
        pros: allPros,
        cons: allCons,
        commuteDaysPerWeek: formData.commuteDaysPerWeek || undefined,
        commuteMinutesDaily: formData.commuteMinutesDaily || undefined,
      },
      ...(formData.contractType === 'PJ' && {
        pjSpecific: {
          effectiveTaxPercentage: formData.effectiveTaxPercentage,
          accountingCostMonthly: formData.accountingCostMonthly,
        },
      }),
    };

    onSubmit(newOffer);
  };

  const currentIdx = steps.findIndex(s => s.id === currentStep);
  const canGoNext = currentIdx < steps.length - 1;
  const canGoPrev = currentIdx > 0;

  const InfoIcon = ({ tooltip }: { tooltip?: string }) => {
    if (!tooltip) return null;
    return (
      <div className="relative group inline-block ml-2">
        <button
          type="button"
          className="text-gray-400 hover:text-gray-600 rounded-full w-5 h-5 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-xs font-bold"
          title={tooltip}
        >
          ?
        </button>
        <div className="invisible group-hover:visible absolute bottom-full mb-2 left-0 bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-nowrap z-10">
          {tooltip}
        </div>
      </div>
    );
  };

  const CurrencyInput = ({ 
    label,
    name, 
    currencyName,
    value, 
    currency,
    onChange,
    tooltip,
    disabled = false 
  }: {
    label: string;
    name: string;
    currencyName: string;
    value: number;
    currency: Currency;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    tooltip?: string;
    disabled?: boolean;
  }) => (
    <div>
      <label className="label flex items-center">
        {label}
        <InfoIcon tooltip={tooltip} />
      </label>
      <div className="flex gap-2">
        <input
          type="number"
          name={name}
          value={value}
          onChange={onChange}
          className="input-field flex-1"
          step="100"
          placeholder="0"
          disabled={disabled}
        />
        <select
          name={currencyName}
          value={currency}
          onChange={onChange}
          className="input-field w-24"
        >
          <option value="BRL">BRL</option>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {initialOffer ? t('forms.editOffer') : t('forms.addOffer')}
            </h2>
            <p className="text-gray-500 text-sm mt-2">Etapa {currentIdx + 1} de {steps.length}</p>
          </div>
          <button onClick={onCancel} className="btn-ghost">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Steps Navigation - Simplified for mobile */}
        <div className="flex flex-col md:flex-row md:items-center md:gap-4 gap-2">
          <div className="flex items-center justify-center gap-2">
            <div className="text-center bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
              {currentIdx + 1}
            </div>
            <div className="hidden md:block text-gray-600 text-sm font-medium">de {steps.length}</div>
          </div>
          <div className="flex-1 hidden md:block">
            <p className="text-sm text-gray-700 font-medium">{steps[currentIdx].label}</p>
            <p className="text-xs text-gray-500">
              {currentIdx === 0 && 'Nome e tipo de contrato'}
              {currentIdx === 1 && 'Salário e férias'}
              {currentIdx === 2 && 'Benefícios e FGTS'}
              {currentIdx === 3 && formData.contractType === 'CLT' && 'Remuneração diferida'}
              {currentIdx === 3 && formData.contractType === 'PJ' && 'Custos associados'}
              {currentIdx === 4 && 'Custos associados'}
              {currentIdx === 5 && 'Fatores qualitativos'}
              {currentIdx === 6 && 'Configuração PJ'}
            </p>
          </div>
          <div className="md:hidden text-center">
            <p className="text-sm text-gray-700 font-medium">{steps[currentIdx].label}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        {currentStep === 'basic' && (
          <div className="card p-8 space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Informações da Oferta</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="label">{t('offer.name')}</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field text-lg"
                  placeholder="Ex: Senior Developer na TechCorp"
                  required
                />
              </div>
              <div>
                <label className="label">{t('offer.contractType')}</label>
                <select
                  name="contractType"
                  value={formData.contractType}
                  onChange={(e) => {
                    handleChange(e);
                    setCurrentStep('basic');
                  }}
                  className="input-field"
                >
                  <option value="CLT">CLT</option>
                  <option value="PJ">PJ</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Direct Remuneration */}
        {currentStep === 'direct' && (
          <div className="card p-8 space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">{t('remuneration.direct')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CurrencyInput
                label={t('remuneration.monthlySalary')}
                name="monthlySalary"
                currencyName="monthlySalaryCurrency"
                value={formData.monthlySalary}
                currency={formData.monthlySalaryCurrency}
                onChange={handleChange}
                tooltip={INFO_TOOLTIPS.monthlySalary}
              />
              <div>
                <label className="label flex items-center">
                  {t('remuneration.vacationDaysPerYear')}
                  <InfoIcon tooltip={INFO_TOOLTIPS.vacationDaysPerYear} />
                </label>
                <input
                  type="number"
                  name="vacationDaysPerYear"
                  value={formData.vacationDaysPerYear}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="20"
                  disabled={formData.contractType === 'CLT'}
                />
                {formData.contractType === 'CLT' && (
                  <p className="text-xs text-blue-600 mt-2">📌 Fixo em 30 dias para CLT</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Indirect Benefits */}
        {currentStep === 'benefits' && (
          <div className="card p-8 space-y-8">
            <h3 className="text-xl font-semibold text-gray-900">{t('remuneration.indirect')}</h3>
            
            {/* Vouchers & Tickets Group */}
            <div className="border-l-4 border-blue-400 pl-6 py-4">
              <h4 className="font-semibold text-gray-900 mb-4">🎟️ {t('benefits.vouchersTickets')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CurrencyInput
                  label={t('benefits.voucherTransport')}
                  name="voucherTransport"
                  currencyName="voucherTransportCurrency"
                  value={formData.voucherTransport}
                  currency={formData.voucherTransportCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.voucherTransport}
                />
                <CurrencyInput
                  label={t('benefits.voucherMeal')}
                  name="voucherMeal"
                  currencyName="voucherMealCurrency"
                  value={formData.voucherMeal}
                  currency={formData.voucherMealCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.voucherMeal}
                />
              </div>
            </div>

            {/* Wellbeing Group */}
            <div className="border-l-4 border-green-400 pl-6 py-4">
              <h4 className="font-semibold text-gray-900 mb-4">💚 {t('benefits.wellbeing')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CurrencyInput
                  label={t('benefits.healthPlanValue')}
                  name="healthPlanValue"
                  currencyName="healthPlanValueCurrency"
                  value={formData.healthPlanValue}
                  currency={formData.healthPlanValueCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.healthPlanValue}
                />
                <div>
                  <label className="label">{t('benefits.healthPlanEmployeeCost')}</label>
                  <input
                    type="number"
                    name="healthPlanEmployeeCost"
                    value={formData.healthPlanEmployeeCost}
                    onChange={handleChange}
                    className="input-field"
                    step="10"
                    placeholder="0"
                  />
                </div>
                <CurrencyInput
                  label={t('benefits.odontologicalInsurance')}
                  name="dentalInsurance"
                  currencyName="dentalInsuranceCurrency"
                  value={formData.dentalInsurance}
                  currency={formData.dentalInsuranceCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.dentalInsurance}
                />
                <div>
                  <label className="label flex items-center">
                    {t('benefits.privatePrevidencePercentage')}
                    <InfoIcon tooltip={INFO_TOOLTIPS.privatePrevidencePercentage} />
                  </label>
                  <input
                    type="number"
                    name="privatePrevidencePercentage"
                    value={formData.privatePrevidencePercentage}
                    onChange={handleChange}
                    className="input-field"
                    step="0.5"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="label flex items-center">
                    {t('benefits.privatePrevidenceMatch')}
                    <InfoIcon tooltip={INFO_TOOLTIPS.privatePrevidenceMatch} />
                  </label>
                  <input
                    type="number"
                    name="privatePrevidenceMatch"
                    value={formData.privatePrevidenceMatch}
                    onChange={handleChange}
                    className="input-field"
                    step="0.5"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Childcare Group */}
            <div className="border-l-4 border-pink-400 pl-6 py-4">
              <h4 className="font-semibold text-gray-900 mb-4">👶 {t('benefits.childcare')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CurrencyInput
                  label={t('benefits.childcareAllowance')}
                  name="childcareAllowance"
                  currencyName="childcareAllowanceCurrency"
                  value={formData.childcareAllowance}
                  currency={formData.childcareAllowanceCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.childcareAllowance}
                />
              </div>
            </div>

            {/* FGTS */}
            {formData.contractType === 'CLT' && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <label className="flex items-center gap-3 cursor-pointer hover:bg-blue-100 p-3 rounded transition-colors">
                  <input
                    type="checkbox"
                    name="fgts"
                    checked={formData.fgts}
                    onChange={handleChange}
                    className="w-4 h-4"
                  />
                  <span className="font-medium text-gray-800">{t('benefits.fgts')}</span>
                  <InfoIcon tooltip={INFO_TOOLTIPS.fgts} />
                </label>
              </div>
            )}
          </div>
        )}

        {/* Deferred Remuneration */}
        {currentStep === 'deferred' && (
          <div className="card p-8 space-y-8">
            <h3 className="text-xl font-semibold text-gray-900">{t('remuneration.deferred')}</h3>
            
            {/* Bonuses */}
            <div className="border-l-4 border-purple-400 pl-6 py-4">
              <h4 className="font-semibold text-gray-900 mb-4">💰 {t('deferred.bonus')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CurrencyInput
                  label={t('deferred.signingBonus')}
                  name="signingBonusValue"
                  currencyName="signingBonusValueCurrency"
                  value={formData.signingBonusValue}
                  currency={formData.signingBonusValueCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.signingBonus}
                />
                <CurrencyInput
                  label={t('deferred.cashBonus')}
                  name="cashBonusValue"
                  currencyName="cashBonusValueCurrency"
                  value={formData.cashBonusValue}
                  currency={formData.cashBonusValueCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.cashBonus}
                />
                <CurrencyInput
                  label={t('deferred.equityBonus')}
                  name="equityBonusValue"
                  currencyName="equityBonusValueCurrency"
                  value={formData.equityBonusValue}
                  currency={formData.equityBonusValueCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.equityBonus}
                />
                <div>
                  <label className="label flex items-center">
                    {t('deferred.retentionBonusMonths')}
                    <InfoIcon tooltip={INFO_TOOLTIPS.retentionBonus} />
                  </label>
                  <input
                    type="number"
                    name="retentionBonusMonths"
                    value={formData.retentionBonusMonths}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Stock Options */}
            <div className="border-l-4 border-orange-400 pl-6 py-4">
              <h4 className="font-semibold text-gray-900 mb-4">📈 {t('deferred.stockOptions')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CurrencyInput
                  label={t('deferred.stockOptionsValue')}
                  name="stockOptionsValue"
                  currencyName="stockOptionsValueCurrency"
                  value={formData.stockOptionsValue}
                  currency={formData.stockOptionsValueCurrency}
                  onChange={handleChange}
                  tooltip={INFO_TOOLTIPS.stockOptions}
                />
                <div>
                  <label className="label">{t('deferred.stockOptionsYearsVesting')}</label>
                  <input
                    type="number"
                    name="stockOptionsYearsVesting"
                    value={formData.stockOptionsYearsVesting}
                    onChange={handleChange}
                    className="input-field"
                    step="0.5"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Other */}
            <div>
              <label className="label">{t('deferred.fgtsMultaPenaltyYears')}</label>
              <input
                type="number"
                name="fgtsMultaPenaltyYears"
                value={formData.fgtsMultaPenaltyYears}
                onChange={handleChange}
                className="input-field"
                placeholder="0"
              />
            </div>
          </div>
        )}

        {/* Work Costs */}
        {currentStep === 'work' && (
          <div className="card p-8 space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">{t('workCosts.title')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">{t('workCosts.presentialDaysPerWeek')}</label>
                <input type="number" name="presentialDaysPerWeek" value={formData.presentialDaysPerWeek} onChange={handleChange} className="input-field" min="0" max="7" placeholder="5" />
              </div>
              <div>
                <label className="label">{t('qualitative.commuteDaysPerWeek')}</label>
                <input type="number" name="commuteDaysPerWeek" value={formData.commuteDaysPerWeek} onChange={handleChange} className="input-field" min="0" max="7" placeholder="0" />
              </div>
              <div>
                <label className="label">{t('qualitative.commuteMinutesDaily')}</label>
                <input type="number" name="commuteMinutesDaily" value={formData.commuteMinutesDaily} onChange={handleChange} className="input-field" placeholder="0" />
              </div>
              <CurrencyInput
                label={t('workCosts.transportMonthly')}
                name="transportMonthly"
                currencyName="transportMonthlyCurrency"
                value={formData.transportMonthly}
                currency={formData.transportMonthlyCurrency}
                onChange={handleChange}
              />
              <CurrencyInput
                label={t('workCosts.extraMealMonthly')}
                name="extraMealMonthly"
                currencyName="extraMealMonthlyCurrency"
                value={formData.extraMealMonthly}
                currency={formData.extraMealMonthlyCurrency}
                onChange={handleChange}
              />
              <CurrencyInput
                label={t('workCosts.clothingMonthly')}
                name="clothingMonthly"
                currencyName="clothingMonthlyCurrency"
                value={formData.clothingMonthly}
                currency={formData.clothingMonthlyCurrency}
                onChange={handleChange}
              />
            </div>
          </div>
        )}

        {/* Qualitative Factors */}
        {currentStep === 'qualitative' && (
          <div className="card p-8 space-y-8">
            <h3 className="text-xl font-semibold text-gray-900">{t('qualitative.title')}</h3>
            
            {/* Rating Scales */}
            <div className="space-y-4">
              <p className="text-sm text-gray-600 font-medium">Avalie cada fator de 1 (mínimo) a 5 (máximo)</p>
              {(['scheduleFlexibility', 'remoteWork', 'culture', 'companySize', 'learningGrowth', 'workLifeBalance'] as const).map(field => (
                <div key={field} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <label className="font-medium text-gray-700">{t(`qualitative.${field}`)}</label>
                    <span className="text-lg font-semibold text-blue-600">{formData[field]}</span>
                  </div>
                  <input
                    type="range"
                    name={field}
                    min="1"
                    max="5"
                    value={formData[field]}
                    onChange={handleChange}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>Pior</span>
                    <span>Melhor</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Pros */}
            <div className="border-t border-gray-200 pt-8">
              <h4 className="font-semibold text-gray-900 mb-4">✅ {t('qualitative.pros')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {Object.entries(t('qualitative.proOptions', { returnObjects: true })).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-green-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.selectedPros.includes(key)}
                      onChange={() => handleProConToggle('pro', key)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className="label">{t('qualitative.otherPros')}</label>
                <textarea
                  name="otherPros"
                  value={formData.otherPros}
                  onChange={handleChange}
                  className="input-field"
                  rows={2}
                  placeholder="Adicione outros prós não listados..."
                />
              </div>
            </div>

            {/* Cons */}
            <div className="border-t border-gray-200 pt-8">
              <h4 className="font-semibold text-gray-900 mb-4">❌ {t('qualitative.cons')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {Object.entries(t('qualitative.conOptions', { returnObjects: true })).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-red-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.selectedCons.includes(key)}
                      onChange={() => handleProConToggle('con', key)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className="label">{t('qualitative.otherCons')}</label>
                <textarea
                  name="otherCons"
                  value={formData.otherCons}
                  onChange={handleChange}
                  className="input-field"
                  rows={2}
                  placeholder="Adicione outros contras não listados..."
                />
              </div>
            </div>
          </div>
        )}

        {/* PJ Specific */}
        {currentStep === 'pj' && (
          <div className="card p-8 space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Configuração PJ</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">{t('pj.effectiveTaxPercentage')}</label>
                <input type="number" name="effectiveTaxPercentage" value={formData.effectiveTaxPercentage} onChange={handleChange} className="input-field" step="0.5" placeholder="20" />
              </div>
              <CurrencyInput
                label={t('pj.accountingCostMonthly')}
                name="accountingCostMonthly"
                currencyName="accountingCostMonthlyCurrency"
                value={formData.accountingCostMonthly}
                currency={formData.accountingCostMonthlyCurrency}
                onChange={handleChange}
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex gap-3 justify-between sticky bottom-0 bg-white pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => {
              if (canGoPrev) setCurrentStep(steps[currentIdx - 1].id);
            }}
            disabled={!canGoPrev}
            className={!canGoPrev ? 'btn-secondary opacity-50 cursor-not-allowed' : 'btn-secondary'}
          >
            ← {t('forms.previous')}
          </button>
          
          <div className="flex gap-3">
            <button type="button" onClick={onCancel} className="btn-tertiary">
              {t('forms.cancel')}
            </button>
            {canGoNext ? (
              <button
                type="button"
                onClick={() => {
                  setCurrentStep(steps[currentIdx + 1].id);
                }}
                className="btn-primary"
              >
                {t('forms.next')} →
              </button>
            ) : (
              <button type="submit" className="btn-primary">
                {t('forms.save')}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
