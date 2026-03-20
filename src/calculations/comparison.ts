import type { Offer, ComparisonResult } from '../types/offer';
import { calculateOffer } from './calculator';

export function compareOffers(offer1: Offer, offer2: Offer): ComparisonResult {
  const result1 = calculateOffer(offer1);
  const result2 = calculateOffer(offer2);

  const deltaLiquidoLivre = result1.salarioLiquidoLivreAnual - result2.salarioLiquidoLivreAnual;
  const percentualLiquidoLivre = (result1.salarioLiquidoLivreAnual / result2.salarioLiquidoLivreAnual - 1) * 100;

  const deltaBruto = result1.salarioBrutoAnual - result2.salarioBrutoAnual;
  const percentualBruto = (result1.salarioBrutoAnual / result2.salarioBrutoAnual - 1) * 100;

  const deltaLiquido = result1.salarioLiquidoAnual - result2.salarioLiquidoAnual;
  const percentualLiquido = (result1.salarioLiquidoAnual / result2.salarioLiquidoAnual - 1) * 100;

  return {
    offer1,
    offer2,
    result1,
    result2,
    deltaLiquidoLvre: deltaLiquidoLivre,
    percentualLiquidoLivre,
    deltaBruto,
    percentualBruto,
    deltaLiquido,
    percentualLiquido,
  };
}
