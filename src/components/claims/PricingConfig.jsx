import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create, update } from '../../services/LocalStorageRepository';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const DEFAULT_PRICING = [
  { id: 'svc-1', service: 'Office Visit (Est)', cptCode: '99213', allowedAmount: 120.00, copay: 25.00, coinsurance: 20 },
  { id: 'svc-2', service: 'ER Visit', cptCode: '99283', allowedAmount: 450.00, copay: 100.00, coinsurance: 20 },
  { id: 'svc-3', service: 'Inpatient Day', cptCode: '99223', allowedAmount: 1800.00, copay: 300.00, coinsurance: 20 },
  { id: 'svc-4', service: 'Outpatient Surgery', cptCode: '49505', allowedAmount: 2200.00, copay: 250.00, coinsurance: 20 },
  { id: 'svc-5', service: 'Lab Panel', cptCode: '80053', allowedAmount: 45.00, copay: 0.00, coinsurance: 0 },
  { id: 'svc-6', service: 'Radiology', cptCode: '71045', allowedAmount: 180.00, copay: 50.00, coinsurance: 20 },
  { id: 'svc-7', service: 'PT Session', cptCode: '97110', allowedAmount: 85.00, copay: 20.00, coinsurance: 20 },
];

const STORAGE_KEY = 'pricingConfig';

export function PricingConfig() {
  const [pricing, setPricing] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = getAll(STORAGE_KEY);
      if (stored.length > 0) {
        setPricing(stored);
      } else {
        DEFAULT_PRICING.forEach((p) => create(STORAGE_KEY, p));
        setPricing(DEFAULT_PRICING);
      }
    } catch {
      setPricing(DEFAULT_PRICING);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateField = useCallback((id, field, value) => {
    setPricing((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
    setSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    setSaving(true);
    try {
      pricing.forEach((item) => {
        const existing = getAll(STORAGE_KEY).find((r) => r.id === item.id);
        if (existing) {
          update(STORAGE_KEY, existing.id, item);
        } else {
          create(STORAGE_KEY, item);
        }
      });
      setSaved(true);
      announceToScreenReader('Pricing configuration saved.');
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  }, [pricing]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-3">
          <div className="h-8 bg-surface-2 rounded w-1/4" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-text">Plan-Based Pricing</h3>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Pricing'}
          </button>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-sm text-success bg-accent-fg rounded-btn px-4 py-3" role="status">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Pricing saved successfully.
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 font-medium text-text-muted">Service</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">CPT Code</th>
                <th className="text-right py-3 px-3 font-medium text-text-muted">Allowed Amount ($)</th>
                <th className="text-right py-3 px-3 font-medium text-text-muted">Member Copay ($)</th>
                <th className="text-right py-3 px-3 font-medium text-text-muted">Coinsurance (%)</th>
              </tr>
            </thead>
            <tbody>
              {pricing.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0 hover:bg-bg transition-colors">
                  <td className="py-3 px-3 font-medium text-text">{item.service}</td>
                  <td className="py-3 px-3 font-mono text-text-muted">{item.cptCode}</td>
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.allowedAmount}
                      onChange={(e) => updateField(item.id, 'allowedAmount', parseFloat(e.target.value) || 0)}
                      aria-label={`Allowed amount for ${item.service}`}
                      className="w-28 text-right rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.copay}
                      onChange={(e) => updateField(item.id, 'copay', parseFloat(e.target.value) || 0)}
                      aria-label={`Copay for ${item.service}`}
                      className="w-28 text-right rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.coinsurance}
                      onChange={(e) => updateField(item.id, 'coinsurance', parseInt(e.target.value, 10) || 0)}
                      aria-label={`Coinsurance for ${item.service}`}
                      className="w-24 text-right rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
