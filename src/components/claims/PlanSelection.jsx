import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create, update } from '../../services/LocalStorageRepository';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const PLANS = [
  {
    key: 'csnp-standard',
    name: 'CSNP Standard',
    deductible: '$500',
    oopMax: '$3,000',
    copayPCP: '$25',
    copaySpecialist: '$50',
    copayER: '$100',
    coinsurance: '20%',
    description: 'Standard coverage with moderate cost-sharing for C-SNP eligible members.',
  },
  {
    key: 'csnp-enhanced',
    name: 'CSNP Enhanced',
    deductible: '$250',
    oopMax: '$2,000',
    copayPCP: '$10',
    copaySpecialist: '$30',
    copayER: '$75',
    coinsurance: '10%',
    description: 'Enhanced coverage with lower cost-sharing and additional supplemental benefits.',
  },
  {
    key: 'csnp-basic',
    name: 'CSNP Basic',
    deductible: '$750',
    oopMax: '$4,500',
    copayPCP: '$35',
    copaySpecialist: '$65',
    copayER: '$150',
    coinsurance: '25%',
    description: 'Basic coverage with higher cost-sharing for budget-conscious members.',
  },
];

const STORAGE_KEY = 'selectedPlan';

export function PlanSelection() {
  const [selectedPlan, setSelectedPlan] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = getAll(STORAGE_KEY);
      if (stored.length > 0) {
        setSelectedPlan(stored[0].planKey || '');
      }
    } catch {
      // default empty
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelect = useCallback((planKey) => {
    setSelectedPlan(planKey);
    setSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    if (!selectedPlan) return;
    setSaving(true);
    try {
      const stored = getAll(STORAGE_KEY);
      if (stored.length > 0) {
        update(STORAGE_KEY, stored[0].id, { planKey: selectedPlan });
      } else {
        create(STORAGE_KEY, { planKey: selectedPlan });
      }
      setSaved(true);
      announceToScreenReader(`Plan ${selectedPlan} selected for claims processing.`);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  }, [selectedPlan]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-text">Plan Selection</h3>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !selectedPlan}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Apply Plan'}
          </button>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-sm text-success bg-accent-fg rounded-btn px-4 py-3" role="status">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Plan applied successfully.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.key;
            return (
              <button
                key={plan.key}
                type="button"
                onClick={() => handleSelect(plan.key)}
                className={`text-left rounded-card p-5 ring-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
                  isSelected
                    ? 'ring-accent bg-accent-fg shadow-lg'
                    : 'ring-border bg-white hover:shadow-md hover:-translate-y-0.5'
                }`}
                aria-pressed={isSelected}
              >
                <h4 className={`font-display text-lg font-semibold ${isSelected ? 'text-accent' : 'text-text'}`}>
                  {plan.name}
                </h4>
                <p className="text-sm text-text-muted mt-1">{plan.description}</p>
                <div className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Deductible</span>
                    <span className="font-mono font-medium text-text">{plan.deductible}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">OOP Max</span>
                    <span className="font-mono font-medium text-text">{plan.oopMax}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">PCP Copay</span>
                    <span className="font-mono font-medium text-text">{plan.copayPCP}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Specialist Copay</span>
                    <span className="font-mono font-medium text-text">{plan.copaySpecialist}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">ER Copay</span>
                    <span className="font-mono font-medium text-text">{plan.copayER}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Coinsurance</span>
                    <span className="font-mono font-medium text-text">{plan.coinsurance}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
