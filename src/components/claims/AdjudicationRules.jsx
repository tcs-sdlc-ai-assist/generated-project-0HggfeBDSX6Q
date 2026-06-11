import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create, update, remove } from '../../services/LocalStorageRepository';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const DEFAULT_RULES = [
  {
    key: 'medicalNecessity',
    label: 'Medical Necessity Review',
    description: 'Require clinical review for services exceeding standard utilization thresholds.',
    enabled: true,
    params: {},
  },
  {
    key: 'bundledServices',
    label: 'Bundled Service Detection',
    description: 'Detect and bundle related services that should be billed as a single claim.',
    enabled: true,
    params: {},
  },
  {
    key: 'duplicateDetection',
    label: 'Duplicate Claim Detection',
    description: 'Identify and reject duplicate claims within a configurable time window.',
    enabled: true,
    params: { windowDays: 90 },
  },
  {
    key: 'timelyFiling',
    label: 'Timely Filing Limit',
    description: 'Reject claims submitted beyond the allowed filing window from date of service.',
    enabled: true,
    params: { days: 180 },
  },
  {
    key: 'maxAllowedAmount',
    label: 'Maximum Allowed Amount',
    description: 'Cap reimbursement at a percentage of the Medicare fee schedule.',
    enabled: true,
    params: { percentOfMedicare: 120 },
  },
  {
    key: 'cobRules',
    label: 'Coordination of Benefits (COB)',
    description: 'Apply COB rules when member has multiple coverage sources.',
    enabled: true,
    params: { primaryPayerFirst: true },
  },
];

const STORAGE_KEY = 'adjudicationRules';

export function AdjudicationRules() {
  const [rules, setRules] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = getAll(STORAGE_KEY);
      if (stored.length > 0) {
        setRules(stored);
      } else {
        const seeded = DEFAULT_RULES.map((r) => ({ ...r, id: r.key }));
        seeded.forEach((r) => create(STORAGE_KEY, r));
        setRules(seeded);
      }
    } catch {
      setRules(DEFAULT_RULES.map((r) => ({ ...r, id: r.key })));
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleRule = useCallback((key) => {
    setRules((prev) => prev.map((r) => (r.key === key ? { ...r, enabled: !r.enabled } : r)));
    setSaved(false);
  }, []);

  const updateParam = useCallback((key, paramKey, value) => {
    setRules((prev) =>
      prev.map((r) =>
        r.key === key ? { ...r, params: { ...r.params, [paramKey]: value } } : r
      )
    );
    setSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    setSaving(true);
    try {
      rules.forEach((rule) => {
        const existing = getAll(STORAGE_KEY).find((r) => r.key === rule.key);
        if (existing) {
          update(STORAGE_KEY, existing.id, rule);
        } else {
          create(STORAGE_KEY, { ...rule, id: rule.key });
        }
      });
      setSaved(true);
      announceToScreenReader('Adjudication rules saved successfully.');
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  }, [rules]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-text">Adjudication Rules</h3>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Rules'}
          </button>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-sm text-success bg-accent-fg rounded-btn px-4 py-3" role="status">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Rules saved successfully.
          </div>
        )}

        <div className="space-y-4">
          {rules.map((rule) => (
            <div
              key={rule.key}
              className="rounded-card bg-bg p-5 ring-1 ring-border space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-text">{rule.label}</h4>
                  <p className="text-sm text-text-muted mt-1">{rule.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rule.enabled}
                  aria-label={`Toggle ${rule.label}`}
                  onClick={() => toggleRule(rule.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
                    rule.enabled ? 'bg-accent' : 'bg-surface-2'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                      rule.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {rule.enabled && rule.key === 'timelyFiling' && (
                <div className="flex items-center gap-3">
                  <label htmlFor={`param-${rule.key}`} className="text-sm text-text-muted">Filing limit (days):</label>
                  <input
                    id={`param-${rule.key}`}
                    type="number"
                    min="1"
                    max="365"
                    value={rule.params.days || 180}
                    onChange={(e) => updateParam(rule.key, 'days', parseInt(e.target.value, 10) || 180)}
                    className="w-24 rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                  />
                </div>
              )}

              {rule.enabled && rule.key === 'maxAllowedAmount' && (
                <div className="flex items-center gap-3">
                  <label htmlFor={`param-${rule.key}`} className="text-sm text-text-muted">% of Medicare:</label>
                  <input
                    id={`param-${rule.key}`}
                    type="number"
                    min="50"
                    max="300"
                    value={rule.params.percentOfMedicare || 120}
                    onChange={(e) => updateParam(rule.key, 'percentOfMedicare', parseInt(e.target.value, 10) || 120)}
                    className="w-24 rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                  />
                </div>
              )}

              {rule.enabled && rule.key === 'duplicateDetection' && (
                <div className="flex items-center gap-3">
                  <label htmlFor={`param-${rule.key}`} className="text-sm text-text-muted">Window (days):</label>
                  <input
                    id={`param-${rule.key}`}
                    type="number"
                    min="1"
                    max="365"
                    value={rule.params.windowDays || 90}
                    onChange={(e) => updateParam(rule.key, 'windowDays', parseInt(e.target.value, 10) || 90)}
                    className="w-24 rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
