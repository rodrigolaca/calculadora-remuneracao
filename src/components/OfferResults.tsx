import { useTranslation } from 'react-i18next';
import type { Offer } from '../types/offer';
import { calculateOffer } from '../calculations/calculator';

interface OfferResultsProps {
  offer: Offer;
  onBack: () => void;
}

export default function OfferResults({ offer, onBack }: OfferResultsProps) {
  const { t } = useTranslation();
  const result = calculateOffer(offer);
  const isCLT = offer.contractType === 'CLT';

  const fmt = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: offer.currency }).format(value);

  return (
    <div className="animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div  className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{offer.name}</h2>
          <div className="flex gap-2 mt-3">
            <span className="badge-gray">{offer.contractType}</span>
            <span className="badge-primary">{offer.currency}</span>
          </div>
        </div>
        <button onClick={onBack} className="btn-tertiary">← Voltar</button>
      </div>

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <MetricBox label={t('results.grossAnnualSalary')} value={fmt(result.salarioBrutoAnual)} monthly={fmt(result.salarioBrutoAnual / 12)} />
        <MetricBox label={t('results.netAnnualSalary')} value={fmt(result.salarioLiquidoAnual)} monthly={fmt(result.salarioLiquidoMensal)} />
        <MetricBox label={t('results.freeLiquidNetAnnual')} value={fmt(result.salarioLiquidoLivreAnual)} monthly={fmt(result.salarioLiquidoLivreMensal)} highlighted />
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Remuneration */}
        <div className="card p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Remuneração</h3>
          <div className="space-y-3">
            <Row label={t('remuneration.direct')} value={fmt(result.remuneracaoDireta)} pct={result.salarioBrutoAnual > 0 ? ((result.remuneracaoDireta / result.salarioBrutoAnual) * 100).toFixed(0) : '0'} />
            <Row label={t('remuneration.indirect')} value={fmt(result.beneficiosIndiretos)} pct={result.salarioBrutoAnual > 0 ? ((result.beneficiosIndiretos / result.salarioBrutoAnual) * 100).toFixed(0) : '0'} />
            {result.remuneracaoDiferida > 0 && <Row label={t('remuneration.deferred')} value={fmt(result.remuneracaoDiferida)} pct={result.salarioBrutoAnual > 0 ? ((result.remuneracaoDiferida / result.salarioBrutoAnual) * 100).toFixed(0) : '0'} />}
            <div className="border-t border-gray-200 pt-3">
              <Row label="Total Bruto" value={fmt(result.salarioBrutoAnual)} bold />
            </div>
          </div>
        </div>

        {/* Taxes */}
        <div className="card p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Impostos</h3>
          <div className="space-y-3">
            {isCLT && (
              <>
                <Row label="INSS" value={fmt(result.inssAnual)} />
                <Row label="IRPF" value={fmt(result.irpfAnual)} />
                {result.fgtsAnual > 0 && <Row label="FGTS" value={fmt(result.fgtsAnual)} highlight="green" />}
              </>
            )}
            {!isCLT && (
              <>
                <Row label="Impostos PJ" value={fmt(result.pjTaxesAnual)} />
                <Row label="Contabilidade" value={fmt(result.pjAccountingCostsAnual)} />
              </>
            )}
            <div className="border-t border-gray-200 pt-3">
              <Row label="Total Impostos" value={fmt(result.impostosTotais)} bold />
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Grid */}
      {(result.transitVouchersAnual > 0 || result.mealVouchersAnual > 0 || result.previdenciaPrivadaAnual > 0 || result.healthPlanNetAnual > 0) && (
        <div className="card p-8 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Benefícios</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {result.transitVouchersAnual > 0 && <BenefitBox label="Vale Transporte" annual={result.transitVouchersAnual} currency={offer.currency} />}
            {result.mealVouchersAnual > 0 && <BenefitBox label="Vale Refeição" annual={result.mealVouchersAnual} currency={offer.currency} />}
            {result.previdenciaPrivadaAnual > 0 && <BenefitBox label="Previdência" annual={result.previdenciaPrivadaAnual} currency={offer.currency} />}
            {result.healthPlanNetAnual > 0 && <BenefitBox label="Plano Saúde" annual={result.healthPlanNetAnual} currency={offer.currency} />}
          </div>
        </div>
      )}

      {/* Pros & Cons */}
      {(result.pros.length > 0 || result.cons.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {result.pros.length > 0 && (
            <div className="card p-8 border-l-4 border-green-500 bg-green-50">
              <h3 className="text-lg font-semibold text-green-900 mb-4">✅ Prós</h3>
              <ul className="space-y-2">
                {result.pros.map((p, i) => <li key={i} className="text-sm text-green-800">• {p}</li>)}
              </ul>
            </div>
          )}
          {result.cons.length > 0 && (
            <div className="card p-8 border-l-4 border-red-500 bg-red-50">
              <h3 className="text-lg font-semibold text-red-900 mb-4">⚠️ Contras</h3>
              <ul className="space-y-2">
                {result.cons.map((c, i) => <li key={i} className="text-sm text-red-800">• {c}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MetricBox({ label, value, monthly, highlighted = false }: any) {
  return (
    <div className={`card p-8 ${highlighted ? 'card-featured ring-2 ring-blue-300' : ''}`}>
      <p className="text-sm font-medium text-gray-600 uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-3xl font-bold mb-1 ${highlighted ? 'text-blue-600' : 'text-gray-900'}`}>{value}</p>
      <p className="text-xs text-gray-500">{monthly}/mês</p>
    </div>
  );
}

function Row({ label, value, pct, bold = false, highlight }: any) {
  return (
    <div className="flex justify-between items-center py-2">
      <span className={bold ? 'font-bold text-gray-900' : 'text-gray-700'}>{label}</span>
      <div className="text-right">
        <p className={`${bold ? 'font-bold text-lg' : ''} ${highlight === 'green' ? 'text-green-600' : 'text-gray-900'}`}>{value}</p>
        {pct && <p className="text-xs text-gray-500">{pct}%</p>}
      </div>
    </div>
  );
}

function BenefitBox({ label, annual, currency }: any) {
  const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(annual);
  const monthly = new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(annual / 12);
  return (
    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
      <p className="text-xs font-medium text-gray-600 uppercase mb-2">{label}</p>
      <p className="text-xl font-bold text-blue-600 mb-1">{fmt}</p>
      <p className="text-xs text-gray-600">{monthly}/mês</p>
    </div>
  );
}
