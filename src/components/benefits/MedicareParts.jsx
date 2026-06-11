import React, { useState, useEffect, useCallback } from 'react';
import { getAll, update } from '../../services/LocalStorageRepository';

const PART_A_FIELDS = [
  { key: 'deductible', label: 'Deductible ($)', min: 0, max: 99999 },
  { key: 'coinsurance', label: 'Coinsurance ($ per day)', min: 0, max: 99999 },
  { key: 'lifetimeReserveDays', label: 'Lifetime Reserve Days', min: 0, max: 365 },
];

const PART_B_FIELDS = [
  { key: 'monthlyPremium', label: 'Monthly Premium ($)', min: 0, max: 9999, step: 0.01 },
  { key: 'annualDeductible', label: 'Annual Deductible ($)', min: 0, max: 99999 },
  { key: 'coinsurance', label: 'Coinsurance (%)', min: 0, max: 100 },
];

const PART_D_FIELDS = [
  { key: 'monthlyPremium', label: 'Monthly Premium ($)', min: 0, max: 9999, step: 0.01 },
  { key: 'annualDeductible', label: 'Annual Deductible ($)', min: 0, max: 99999 },
  { key: 'coverageGapThreshold', label: 'Coverage Gap Threshold ($)', min: 0, max: 99999 },
  { key: 'catastrophicThreshold', label: 'Catastrophic Coverage Threshold ($)', min: 0, max: 99999 },
];

export function MedicareParts() {
  const [partA, setPartA] = useState({ deductible: 0, coinsurance: 0, lifetimeReserveDays: 0 });
  const [partB, setPartB] = useState({ monthlyPremium: 0, annualDeductible: 0, coinsurance: 0 });
  const [partD, setPartD] = useState({ monthlyPremium: 0, annualDeductible: 0, coverageGapThreshold: 0, catastrophicThreshold: 0 });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const records = getAll('benefits');
      const config = records.find((r) => r.id === 'benefits-config');
      if (config && config.medicareParts) {
        setPartA(config.medicareParts.partA || partA);
        setPartB(config.medicareParts.partB || partB);
        setPartD(config.medicareParts.partD || partD);
      }
    } catch (err) {
      setError('Failed to load Medicare configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handlePartAChange = useCallback((key, value) => {
    setPartA((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handlePartBChange = useCallback((key, value) => {
    setPartB((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handlePartDChange = useCallback((key, value) => {
    setPartD((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const result = update('benefits', 'benefits-config', {
        medicareParts: { partA, partB, partD },
      });
      if (result.success) {
        setFeedback({ type: 'success', message: 'Medicare configuration saved.' });
      } else {
        setFeedback({ type: 'error', message: result.error || 'Save failed.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Save failed.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  }, [partA, partB, partD]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-card bg-surface p-6 ring-1 ring-border">
            <div className="h-6 w-24 bg-bg rounded-card animate-pulse mb-4" />
            <div className="space-y-3">
              {[1, 2, 3].map((j) => (
                <div key={j} className="h-10 bg-bg rounded-card animate-pulse" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border text-center">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-btn px-4 py-3 text-sm font-medium flex items-center gap-2 ${
            feedback.type === 'success' ? 'bg-accent-fg text-success' : 'bg-red-50 text-danger'
          }`}
          role="alert"
        >
          {feedback.type === 'success' ? (
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          )}
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Part A */}
        <div className="rounded-card bg-surface p-6 ring-1 ring-border">
          <h3 className="font-display text-xl font-semibold text-text mb-1">Part A</h3>
          <p className="text-sm text-text-muted mb-5">Hospital Insurance</p>
          <div className="space-y-4">
            {PART_A_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`partA-${field.key}`}
                  className="block text-sm font-medium text-text mb-2"
                >
                  {field.label}
                </label>
                <input
                  id={`partA-${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step || 1}
                  value={partA[field.key] ?? 0}
                  onChange={(e) =>
                    handlePartAChange(
                      field.key,
                      field.step ? parseFloat(e.target.value) || 0 : parseInt(e.target.value, 10) || 0,
                    )
                  }
                  className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-base text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Part B */}
        <div className="rounded-card bg-surface p-6 ring-1 ring-border">
          <h3 className="font-display text-xl font-semibold text-text mb-1">Part B</h3>
          <p className="text-sm text-text-muted mb-5">Medical Insurance</p>
          <div className="space-y-4">
            {PART_B_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`partB-${field.key}`}
                  className="block text-sm font-medium text-text mb-2"
                >
                  {field.label}
                </label>
                <input
                  id={`partB-${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step || 1}
                  value={partB[field.key] ?? 0}
                  onChange={(e) =>
                    handlePartBChange(
                      field.key,
                      field.step ? parseFloat(e.target.value) || 0 : parseInt(e.target.value, 10) || 0,
                    )
                  }
                  className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-base text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Part D */}
        <div className="rounded-card bg-surface p-6 ring-1 ring-border">
          <h3 className="font-display text-xl font-semibold text-text mb-1">Part D</h3>
          <p className="text-sm text-text-muted mb-5">Prescription Drug</p>
          <div className="space-y-4">
            {PART_D_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`partD-${field.key}`}
                  className="block text-sm font-medium text-text mb-2"
                >
                  {field.label}
                </label>
                <input
                  id={`partD-${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step || 1}
                  value={partD[field.key] ?? 0}
                  onChange={(e) =>
                    handlePartDChange(
                      field.key,
                      field.step ? parseFloat(e.target.value) || 0 : parseInt(e.target.value, 10) || 0,
                    )
                  }
                  className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-base text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? 'Saving...' : 'Save Medicare Configuration'}
      </button>
    </div>
  );
}

export default MedicareParts;
