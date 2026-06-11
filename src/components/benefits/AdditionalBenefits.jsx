import React, { useState, useEffect, useCallback } from 'react';
import { getAll, update } from '../../services/LocalStorageRepository';

export function AdditionalBenefits() {
  const [benefits, setBenefits] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const records = getAll('benefits');
      const config = records.find((r) => r.id === 'benefits-config');
      if (config && config.additionalBenefits) {
        setBenefits(config.additionalBenefits);
      }
    } catch (err) {
      setError('Failed to load additional benefits.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggle = useCallback((index) => {
    setBenefits((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], enabled: !next[index].enabled };
      return next;
    });
  }, []);

  const handleLimitsChange = useCallback((index, value) => {
    setBenefits((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], limits: value };
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const result = update('benefits', 'benefits-config', { additionalBenefits: benefits });
      if (result.success) {
        setFeedback({ type: 'success', message: 'Additional benefits saved.' });
      } else {
        setFeedback({ type: 'error', message: result.error || 'Save failed.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Save failed.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  }, [benefits]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-card bg-surface p-5 ring-1 ring-border">
            <div className="h-5 w-32 bg-bg rounded-card animate-pulse mb-3" />
            <div className="h-4 w-full bg-bg rounded-card animate-pulse" />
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {benefits.map((benefit, index) => (
          <div
            key={benefit.key}
            className={`rounded-card p-5 ring-1 transition-all duration-200 ${
              benefit.enabled
                ? 'bg-surface ring-border hover:shadow-lg hover:-translate-y-0.5'
                : 'bg-bg ring-border opacity-70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-text">{benefit.label}</h3>
                <p className="text-sm text-text-muted mt-1">{benefit.description}</p>
              </div>
              <label className="shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={benefit.enabled}
                  onChange={() => handleToggle(index)}
                  className="w-5 h-5 rounded accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                />
                <span className="sr-only">
                  {benefit.enabled ? 'Disable' : 'Enable'} {benefit.label}
                </span>
              </label>
            </div>

            {benefit.enabled && (
              <div className="mt-4">
                <label
                  htmlFor={`limits-${benefit.key}`}
                  className="block text-xs font-medium text-text-muted mb-1.5"
                >
                  Limits / Notes
                </label>
                <input
                  id={`limits-${benefit.key}`}
                  type="text"
                  value={benefit.limits || ''}
                  onChange={(e) => handleLimitsChange(index, e.target.value)}
                  placeholder="e.g., $75 per quarter"
                  className="w-full rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? 'Saving...' : 'Save Additional Benefits'}
      </button>
    </div>
  );
}

export default AdditionalBenefits;
