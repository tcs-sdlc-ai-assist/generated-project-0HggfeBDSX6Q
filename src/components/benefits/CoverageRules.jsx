import React, { useState, useEffect, useCallback } from 'react';
import { getAll, update } from '../../services/LocalStorageRepository';

export function CoverageRules() {
  const [rules, setRules] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const records = getAll('benefits');
      const config = records.find((r) => r.id === 'benefits-config');
      if (config && config.coverageRules) {
        setRules(config.coverageRules);
      }
    } catch (err) {
      setError('Failed to load coverage rules.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggle = useCallback((index) => {
    setRules((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], enabled: !next[index].enabled };
      return next;
    });
  }, []);

  const handleValueChange = useCallback((index, value) => {
    setRules((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], value };
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const result = update('benefits', 'benefits-config', { coverageRules: rules });
      if (result.success) {
        setFeedback({ type: 'success', message: 'Coverage rules saved.' });
      } else {
        setFeedback({ type: 'error', message: result.error || 'Save failed.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Save failed.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  }, [rules]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-14 bg-bg rounded-card animate-pulse" />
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

      <div className="rounded-card bg-surface ring-1 ring-border divide-y divide-border">
        {rules.map((rule, index) => (
          <div key={rule.key} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-3">
                <label className="flex items-center gap-3 cursor-pointer shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => handleToggle(index)}
                    className="w-5 h-5 rounded accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                  />
                </label>
                <div>
                  <p className="text-sm font-medium text-text">{rule.label}</p>
                  <p className="text-sm text-text-muted mt-1">{rule.description}</p>
                </div>
              </div>
            </div>

            {rule.key === 'outOfNetwork' && rule.enabled && (
              <select
                value={rule.value || 'none'}
                onChange={(e) => handleValueChange(index, e.target.value)}
                aria-label="Out-of-network coverage level"
                className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors cursor-pointer"
              >
                <option value="none">None</option>
                <option value="partial">Partial</option>
                <option value="full">Full</option>
              </select>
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
        {saving ? 'Saving...' : 'Save Rules'}
      </button>
    </div>
  );
}

export default CoverageRules;
