import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create, update } from '../../services/LocalStorageRepository';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const DEFAULT_AUTH_SERVICES = [
  { key: 'inpatient', label: 'Inpatient Admissions', enabled: true, maxUnits: null },
  { key: 'outpatientSurgery', label: 'Outpatient Surgery', enabled: true, maxUnits: null },
  { key: 'advancedImaging', label: 'Advanced Imaging (MRI/CT)', enabled: true, maxUnits: 2 },
  { key: 'dme', label: 'DME > $500', enabled: true, maxUnits: null },
  { key: 'specialtyDrugs', label: 'Specialty Drugs', enabled: true, maxUnits: null },
  { key: 'homeHealth', label: 'Home Health', enabled: false, maxUnits: 20 },
  { key: 'skilledNursing', label: 'Skilled Nursing', enabled: true, maxUnits: 30 },
];

const STORAGE_KEY = 'authorizationRules';

export function AuthorizationLogic() {
  const [services, setServices] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = getAll(STORAGE_KEY);
      if (stored.length > 0) {
        setServices(stored);
      } else {
        const seeded = DEFAULT_AUTH_SERVICES.map((s) => ({ ...s, id: s.key }));
        seeded.forEach((s) => create(STORAGE_KEY, s));
        setServices(seeded);
      }
    } catch {
      setServices(DEFAULT_AUTH_SERVICES.map((s) => ({ ...s, id: s.key })));
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleService = useCallback((key) => {
    setServices((prev) => prev.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s)));
    setSaved(false);
  }, []);

  const updateMaxUnits = useCallback((key, value) => {
    setServices((prev) =>
      prev.map((s) => (s.key === key ? { ...s, maxUnits: value } : s))
    );
    setSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    setSaving(true);
    try {
      services.forEach((svc) => {
        const existing = getAll(STORAGE_KEY).find((r) => r.key === svc.key);
        if (existing) {
          update(STORAGE_KEY, existing.id, svc);
        } else {
          create(STORAGE_KEY, { ...svc, id: svc.key });
        }
      });
      setSaved(true);
      announceToScreenReader('Authorization rules saved.');
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  }, [services]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-text">Prior Authorization Configuration</h3>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Authorization Rules'}
          </button>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-sm text-success bg-accent-fg rounded-btn px-4 py-3" role="status">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Authorization rules saved successfully.
          </div>
        )}

        <div className="space-y-3">
          {services.map((svc) => (
            <div
              key={svc.key}
              className="flex items-center justify-between gap-4 rounded-card bg-bg p-4 ring-1 ring-border"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={svc.enabled}
                  aria-label={`Toggle prior auth for ${svc.label}`}
                  onClick={() => toggleService(svc.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
                    svc.enabled ? 'bg-accent' : 'bg-surface-2'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                      svc.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className={`text-sm font-medium ${svc.enabled ? 'text-text' : 'text-text-muted'}`}>
                  {svc.label}
                </span>
              </div>

              {svc.enabled && (
                <div className="flex items-center gap-2">
                  <label htmlFor={`auth-units-${svc.key}`} className="text-xs text-text-muted">
                    Max units w/o auth:
                  </label>
                  <input
                    id={`auth-units-${svc.key}`}
                    type="number"
                    min="0"
                    value={svc.maxUnits ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateMaxUnits(svc.key, val === '' ? null : parseInt(val, 10));
                    }}
                    placeholder="Unlimited"
                    className="w-24 rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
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
