import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOffers } from './hooks/useOffers';
import OfferForm from './components/OfferForm';
import OfferResults from './components/OfferResults';
import ComparisonView from './components/ComparisonView';
import LanguageSwitcher from './components/LanguageSwitcher';
import type { Offer } from './types/offer';

type View = 'list' | 'form' | 'results' | 'comparison';

function App() {
  const { t } = useTranslation();
  const { offers, addOffer, updateOffer, deleteOffer, loading } = useOffers();
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedOfferIds, setSelectedOfferIds] = useState<string[]>([]);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">{t('app.loading') || 'Loading...'}</p>
        </div>
      </div>
    );
  }

  const handleAddOffer = (offer: Offer) => {
    if (editingOffer) {
      updateOffer(editingOffer.id, offer);
      setEditingOffer(null);
    } else {
      addOffer(offer);
    }
    setCurrentView('list');
  };

  const handleEditOffer = (offer: Offer) => {
    setEditingOffer(offer);
    setCurrentView('form');
  };

  const handleDeleteOffer = (id: string) => {
    deleteOffer(id);
    setSelectedOfferIds(prev => prev.filter(sid => sid !== id));
  };

  const handleCompare = () => {
    if (selectedOfferIds.length === 2) {
      setCurrentView('comparison');
    }
  };

  const handleViewOffer = (id: string) => {
    setSelectedOfferIds([id]);
    setCurrentView('results');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Title */}
            <div className="flex-1 flex items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{t('app.title')}</h1>
                <p className="text-xs text-gray-500 mt-0.5">{t('app.subtitle')}</p>
              </div>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'list' && (
          <OffersList
            offers={offers}
            selectedIds={selectedOfferIds}
            onSelect={(id) => {
              setSelectedOfferIds(prev =>
                prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id].slice(-2)
              );
            }}
            onAddOffer={() => {
              setEditingOffer(null);
              setCurrentView('form');
            }}
            onEditOffer={handleEditOffer}
            onDeleteOffer={handleDeleteOffer}
            onViewOffer={handleViewOffer}
            onCompare={handleCompare}
            canCompare={selectedOfferIds.length === 2}
          />
        )}

        {currentView === 'form' && (
          <OfferForm
            initialOffer={editingOffer}
            onSubmit={handleAddOffer}
            onCancel={() => {
              setEditingOffer(null);
              setCurrentView('list');
            }}
          />
        )}

        {currentView === 'results' && selectedOfferIds.length === 1 && (
          <OfferResults
            offer={offers.find(o => o.id === selectedOfferIds[0])!}
            onBack={() => setCurrentView('list')}
          />
        )}

        {currentView === 'comparison' && selectedOfferIds.length === 2 && (
          <ComparisonView
            offer1={offers.find(o => o.id === selectedOfferIds[0])!}
            offer2={offers.find(o => o.id === selectedOfferIds[1])!}
            onBack={() => setCurrentView('list')}
          />
        )}
      </main>
    </div>
  );
}

interface OffersListProps {
  offers: Offer[];
  selectedIds: string[];
  onSelect: (id: string) => void;
  onAddOffer: () => void;
  onEditOffer: (offer: Offer) => void;
  onDeleteOffer: (id: string) => void;
  onViewOffer: (id: string) => void;
  onCompare: () => void;
  canCompare: boolean;
}

function OffersList({
  offers,
  selectedIds,
  onSelect,
  onAddOffer,
  onEditOffer,
  onDeleteOffer,
  onViewOffer,
  onCompare,
  canCompare,
}: OffersListProps) {
  const { t } = useTranslation();

  if (offers.length === 0) {
    return (
      <div className="empty-state">
        <svg
          className="empty-state-icon w-16 h-16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="empty-state-title">{t('app.noOffers') || 'No offers yet'}</h3>
        <p className="empty-state-description">
          {t('app.noOffersDescription') || 'Create your first offer to get started'}
        </p>
        <button onClick={onAddOffer} className="btn-primary mt-6">
          {t('forms.addOffer')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Section: Title and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{t('navigation.calculator')}</h2>
          <p className="text-gray-500 text-sm mt-1">{t('app.selectOffers') || 'View and compare your offers'}</p>
        </div>
        <button onClick={onAddOffer} className="btn-primary">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('forms.addOffer')}
        </button>
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offers.map(offer => (
          <div key={offer.id} className="card-interactive p-6 group">
            {/* Header with Checkbox */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1 cursor-pointer" onClick={() => onViewOffer(offer.id)}>
                <h3 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                  {offer.name}
                </h3>
                <div className="flex gap-2 mt-2">
                  <span className="badge-gray">{offer.contractType}</span>
                  <span className="badge-primary">{offer.currency}</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={selectedIds.includes(offer.id)}
                onChange={() => onSelect(offer.id)}
                className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200 my-4"></div>

            {/* Actions */}
            <div className="flex gap-2 sm:gap-3 flex-wrap">
              <button
                onClick={() => onViewOffer(offer.id)}
                className="btn-tertiary btn-sm flex-1 min-w-fit"
              >
                {t('forms.view')}
              </button>
              <button
                onClick={() => onEditOffer(offer)}
                className="btn-secondary btn-sm flex-1 min-w-fit"
              >
                {t('forms.editOffer')}
              </button>
              <button
                onClick={() => onDeleteOffer(offer.id)}
                className="btn-danger btn-sm flex-1 min-w-fit"
                title={t('forms.deleteOffer')}
              >
                {t('forms.delete')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Compare Section */}
      {canCompare && (
        <div className="animate-slide-in-up">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200 p-6 text-center">
            <p className="text-gray-700 mb-4 font-medium">
              {t('comparison.selectTwoOffers') || 'You have selected 2 offers. Compare them to see the difference.'}
            </p>
            <button onClick={onCompare} className="btn-primary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3v3m-6-10v10a1 1 0 001 1h1m-1-1H5a1 1 0 00-1 1v1m1-1V5a1 1 0 011-1h1m0 0V3m6 0v2m0 0V3" />
              </svg>
              {t('comparison.compare')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
