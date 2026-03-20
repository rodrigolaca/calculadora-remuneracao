import { useState, useEffect } from 'react';
import type { Offer } from '../types/offer';

const STORAGE_KEY = 'compensation_calculator_offers';

export function useOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setOffers(parsed);
      }
    } catch (error) {
      console.error('Error loading offers:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save to localStorage whenever offers change
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(offers));
    }
  }, [offers, loading]);

  const addOffer = (offer: Offer) => {
    setOffers(prev => [...prev, offer]);
  };

  const updateOffer = (id: string, updated: Offer) => {
    setOffers(prev => prev.map(o => o.id === id ? updated : o));
  };

  const deleteOffer = (id: string) => {
    setOffers(prev => prev.filter(o => o.id !== id));
  };

  const getOffer = (id: string) => {
    return offers.find(o => o.id === id);
  };

  return {
    offers,
    loading,
    addOffer,
    updateOffer,
    deleteOffer,
    getOffer,
  };
}
