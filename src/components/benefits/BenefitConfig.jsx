import React, { useState, useEffect, useCallback } from 'react';
import { getAll, update } from '../../services/LocalStorageRepository';

const CONDITIONS = [
  { key: 'diabetes', label: 'Diabetes' },
  { key: 'cardiovascular', label: 'Cardiovascular' },
  { key: 'copd', label: 'COPD' },
  { key: 'ckd', label: 'CKD' },
  { key: 'mentalHealth', label: 'Mental Health' },
  { key: 'neurological', label: 'Neurological' },
];

const FIELD_DEFS = [
  { key: 'primaryCareVisits', label: 'Primary Care Visits', type: 'number', min: 0, max: 52 },
  { key: 'specialistVisits', label: 'Specialist Visits', type: 'number', min: 0, max: 52 },
  { key: 'hospitalDays', label: 'Hospital Days', type: 'number', min: 0, max: 365 },
  { key: 'prescriptionDrugCoverage', label: 'Prescription Drug Coverage', type: 'toggle' },
  { key: 'labTests', label: 'Lab Tests', type: 'number', min: 0, max: 52 },
  { key: 'dmeCoverage', label: 'DME Coverage', type: 'toggle' },
];

export function BenefitConfig() {
  const [packages, setPackages] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [saving, setSaving] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const records = getAll('benefits');
      const config = records.find((r) => r.id === 'benefits-config');
      if (config && config.benefitPackages) {
        setPackages(config.benefitPackages);
      }
    } catch (err) {
      setError('Failed to load benefit packages.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFieldChange = useCallback((conditionKey, fieldKey, value) => {
    setPackages((prev) => ({
      ...prev,
      [conditionKey]: {
        ...prev[conditionKey],
        [fieldKey]: value,
      },
    }));
  }, []);

  const handleSave = useCallback(
    async (conditionKey) => {
      setSaving(conditionKey);
      setFeedback(null);
      try {
        const records = getAll('benefits');
        const config = records.find((r) => r.id === 'benefits-config');
        if (!config) {
          setFeedback({ type: 'error', message: 'Configuration not found.' });
          return;
        }
        const updatedPackages = { ...config.benefitPackages, [conditionKey]: packages[conditionKey] };
        const result = update('benefits', 'benefits-config', { benefitPackages: updatedPackages });
        if (result.success) {
          setFeedback({ type: 'success', message: `${CONDITIONS.find((c) => c.key === conditionKey)?.label} package saved.` });
        } else {
          setFeedback({ type: 'error', message: result.error || 'Save failed.' });
        }
      } catch (err) {
        setFeedback({ type: 'error', message: 'Save failed.' });
      } finally {
        setSaving(null);
        setTimeout(() => setFeedback(null), 3000);
      }
    },
    [packages],
  );

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-bg rounded-card animate-pulse" />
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
    <div className="space-y-4">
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

      {CONDITIONS.map((condition) => {
        const isExpanded = expanded === condition.key;
        const pkg = packages[condition.key] || {};
        return (
          <div
            key={condition.key}
            className="rounded-card bg-surface ring-1 ring-border overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setExpanded(isExpanded ? null : condition.key)}
              className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-bg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset cursor-pointer"
              aria-expanded={isExpanded}
            >
              <h3 className="font-display text-xl font-semibold text-text">{condition.label}</h3>
              <svg
                className={`w-5 h-5 text-text-muted transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>

            {isExpanded && (
              <div className="px-6 pb-6 space-y-5 border-t border-border pt-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {FIELD_DEFS.map((field) => (
                    <div key={field.key}>
                      {field.type === 'toggle' ? (
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!pkg[field.key]}
                            onChange={(e) => handleFieldChange(condition.key, field.key, e.target.checked)}
                            className="w-5 h-5 rounded accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                          />
                          <span className="text-sm font-medium text-text">{field.label}</span>
                        </label>
                      ) : (
                        <>
                          <label
                            htmlFor={`${condition.key}-${field.key}`}
                            className="block text-sm font-medium text-text mb-2"
                          >
                            {field.label}
                          </label>
                          <input
                            id={`${condition.key}-${field.key}`}
                            type="number"
                            min={field.min}
                            max={field.max}
                            value={pkg[field.key] ?? 0}
                            onChange={(e) =>
                              handleFieldChange(condition.key, field.key, parseInt(e.target.value, 10) || 0)
                            }
                            className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-base text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                          />
                        </>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleSave(condition.key)}
                    disabled={saving === condition.key}
                    className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving === condition.key ? 'Saving...' : 'Save Package'}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default BenefitConfig;
