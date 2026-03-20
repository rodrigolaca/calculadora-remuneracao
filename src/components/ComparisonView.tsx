import { useTranslation } from 'react-i18next';
import type { Offer } from '../types/offer';
import { calculateOffer } from '../calculations/calculator';

interface ComparisonViewProps {
  offer1: Offer;
  offer2: Offer;
  onBack: () => void;
}

export default function ComparisonView({ offer1, offer2, onBack }: ComparisonViewProps) {
  const { t } = useTranslation();
  const r1 = calculateOffer(offer1);
  const r2 = calculateOffer(offer2);

  const delta = r1.salarioLiquidoLivreAnual - r2.salarioLiquidoLivreAnual;
  const pct = r2.salarioLiquidoLivreAnual > 0 ? (delta / r2.salarioLiquidoLivreAnual) * 100 : 0;

  const fmt = (v: number, c: string) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: c }).format(v);

  const betterOffer = delta > 0 ? offer1.name : offer2.name;
  const indicator = delta > 0 ? '▲' : '▼';
  const deltaColor = delta > 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <h2 className="text-3xl font-bold text-gray-900">{t('comparison.title')}</h2>
        <button onClick={onBack} className="btn-tertiary">← Voltar</button>
      </div>

      {/* Primary Comparison */}
      <div className="card-featured p-8 mb-8 ring-2 ring-blue-300">
        <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">💰 {t('comparison.freeLiquidComparison')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-3">{offer1.name}</h4>
            <p className="text-3xl font-bold text-gray-900">{fmt(r1.salarioLiquidoLivreAnual, offer1.currency)}</p>
            <p className="text-sm text-gray-500 mt-2">{offer1.contractType}</p>
          </div>

          <div className="flex flex-col justify-center items-center">
            <p className={`text-6xl font-bold mb-2 ${deltaColor}`}>{indicator}</p>
            <p className={`text-2xl font-bold ${deltaColor}`}>{fmt(Math.abs(delta), offer1.currency)}</p>
            <p className={`text-lg font-semibold ${deltaColor}`}>({pct > 0 ? '+' : ''}{pct.toFixed(1)}%)</p>
            <p className="text-sm text-gray-600 mt-4 font-medium">{betterOffer} é melhor</p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-3">{offer2.name}</h4>
            <p className="text-3xl font-bold text-gray-900">{fmt(r2.salarioLiquidoLivreAnual, offer2.currency)}</p>
            <p className="text-sm text-gray-500 mt-2">{offer2.contractType}</p>
          </div>
        </div>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Bruto */}
        <ComparisonMetric
          title="Salário Bruto Anual"
          v1={fmt(r1.salarioBrutoAnual, offer1.currency)}
          v2={fmt(r2.salarioBrutoAnual, offer2.currency)}
          delta={r1.salarioBrutoAnual - r2.salarioBrutoAnual}
          c={offer1.currency}
        />

        {/* Líquido */}
        <ComparisonMetric
          title="Salário Líquido Anual"
          v1={fmt(r1.salarioLiquidoAnual, offer1.currency)}
          v2={fmt(r2.salarioLiquidoAnual, offer2.currency)}
          delta={r1.salarioLiquidoAnual - r2.salarioLiquidoAnual}
          c={offer1.currency}
        />
      </div>

      {/* Details Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DetailCard offer={offer1} result={r1} fmt={fmt} />
        <DetailCard offer={offer2} result={r2} fmt={fmt} />
      </div>
    </div>
  );
}

function ComparisonMetric({ title, v1, v2, delta, c }: any) {
  return (
    <div className="card p-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">{title}</h3>
      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-1">Oferta 1</p>
          <p className="text-2xl font-bold text-gray-900">{v1}</p>
        </div>
        <div className="border-t border-gray-200 pt-4">
          <p className="text-sm text-gray-600 mb-1">Oferta 2</p>
          <p className="text-2xl font-bold text-gray-900">{v2}</p>
        </div>
        <div className={`border-t border-gray-200 pt-4 ${delta > 0 ? 'text-green-600' : 'text-red-600'}`}>
          <p className="text-sm font-medium mb-1">{delta > 0 ? 'Oferta 1 é melhor em:' : 'Oferta 2 é melhor em:'}</p>
          <p className="text-xl font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: c }).format(Math.abs(delta))}</p>
        </div>
      </div>
    </div>
  );
}

function DetailCard({ offer, result, fmt }: any) {
  return (
    <div className="card p-8">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">{offer.name}</h3>
      <div className="space-y-4 text-sm">
        <div className="flex justify-between pb-2 border-b border-gray-200">
          <span className="text-gray-600">Remuneração Direta</span>
          <span className="font-medium text-gray-900">{fmt(result.remuneracaoDireta, offer.currency)}</span>
        </div>
        <div className="flex justify-between pb-2 border-b border-gray-200">
          <span className="text-gray-600">Benefícios Indiretos</span>
          <span className="font-medium text-gray-900">{fmt(result.beneficiosIndiretos, offer.currency)}</span>
        </div>
        <div className="flex justify-between pb-2 border-b border-gray-200">
          <span className="text-gray-600">Impostos Totais</span>
          <span className="font-medium text-red-600">-{fmt(result.impostosTotais, offer.currency)}</span>
        </div>
        <div className="flex justify-between pt-2 font-semibold text-lg text-gray-900">
          <span>Líquido Livre</span>
          <span>{fmt(result.salarioLiquidoLivreAnual, offer.currency)}</span>
        </div>
      </div>
    </div>
  );
}
