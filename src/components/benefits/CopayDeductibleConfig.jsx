import React, { useState, useEffect, useCallback } from 'react';
import { getAll, update } from '../../services/LocalStorageRepository';

export function CopayDeductibleConfig() {
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const records = getAll('benefits');
      const config = records.find((r) => r.id === 'benefits-config');
      if (config && config.copayDeductible) {
        setRows(config.copayDeductible);
      }
    } catch (err) {
      setError('Failed to load copay/deductible configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFieldChange = useCallback((index, field, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const result = update('benefits', 'benefits-config', { copayDeductible: rows });
      if (result.success) {
        setFeedback({ type: 'success', message: 'Copay and deductible configuration saved.' });
      } else {
        setFeedback({ type: 'error', message: result.error || 'Save failed.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Save failed.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  }, [rows]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-10 bg-bg rounded-card animate-pulse" />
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

      <div className="rounded-card bg-surface ring-1 ring-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-bg">
                <th className="text-left px-6 py-3 font-medium text-text">Service Type</th>
                <th className="text-left px-6 py-3 font-medium text-text">Copay Amount ($)</th>
                <th className="text-left px-6 py-3 font-medium text-text">Deductible Applies</th>
                <th className="text-left px-6 py-3 font-medium text-text">Coinsurance (%)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.service} className="border-b border-border last:border-b-0 hover:bg-bg transition-colors">
                  <td className="px-6 py-3 font-medium text-text">{row.service}</td>
                  <td className="px-6 py-3">
                    <label htmlFor={`copay-${index}`} className="sr-only">
                      Copay amount for {row.service}
                    </label>
                    <input
                      id={`copay-${index}`}
                      type="number"
                      min={0}
                      max={99999}
                      value={row.copay}
                      onChange={(e) => handleFieldChange(index, 'copay', parseInt(e.target.value, 10) || 0)}
                      className="w-28 rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                    />
                  </td>
                  <td className="px-6 py-3">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={row.deductibleApplies}
                        onChange={(e) => handleFieldChange(index, 'deductibleApplies', e.target.checked)}
                        className="w-5 h-5 rounded accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                      />
                      <span className="text-sm text-text-muted">{row.deductibleApplies ? 'Yes' : 'No'}</span>
                    </label>
                  </td>
                  <td className="px-6 py-3">
                    <label htmlFor={`coinsurance-${index}`} className="sr-only">
                      Coinsurance percentage for {row.service}
                    </label>
                    <input
                      id={`coinsurance-${index}`}
                      type="number"
                      min={0}
                      max={100}
                      value={row.coinsurance}
                      onChange={(e) => handleFieldChange(index, 'coinsurance', parseInt(e.target.value, 10) || 0)}
                      className="w-24 rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:outline-none shadow-sm transition-colors"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? 'Saving...' : 'Save Configuration'}
      </button>
    </div>
  );
}

export default CopayDeductibleConfig;
