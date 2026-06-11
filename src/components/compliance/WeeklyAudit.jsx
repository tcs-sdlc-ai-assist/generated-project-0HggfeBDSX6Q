import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create } from '../../services/LocalStorageRepository';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const REFERENCE_DATE = new Date('2024-06-11');

function getWeekLabel() {
  const start = new Date(REFERENCE_DATE);
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return `${start.toISOString().slice(0, 10)} — ${end.toISOString().slice(0, 10)}`;
}

const CHECKLIST_ITEMS = [
  { key: 'newEnrollments', label: 'New enrollments reviewed', notes: '' },
  { key: 'eligibilityReverifications', label: 'Eligibility re-verifications completed', notes: '' },
  { key: 'claimsAdjudication', label: 'Claims adjudication accuracy check', notes: '' },
  { key: 'providerNetwork', label: 'Provider network updates', notes: '' },
  { key: 'careManagement', label: 'Care management triggers processed', notes: '' },
];

export function WeeklyAudit() {
  const [items, setItems] = useState(() =>
    CHECKLIST_ITEMS.map((item) => ({ ...item, checked: false, status: 'pending' }))
  );
  const [auditHistory, setAuditHistory] = useState([]);
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = getAll('compliance');
      setAuditHistory(stored.filter((r) => r.type === 'weeklyAudit'));
    } catch {
      // empty
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleCheck = useCallback((key) => {
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, checked: !item.checked } : item
      )
    );
    setCompleted(false);
  }, []);

  const updateStatus = useCallback((key, status) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, status } : item))
    );
    setCompleted(false);
  }, []);

  const updateNotes = useCallback((key, notes) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, notes } : item))
    );
    setCompleted(false);
  }, []);

  const handleCompleteAudit = useCallback(() => {
    setCompleting(true);
    setTimeout(() => {
      const auditRecord = {
        type: 'weeklyAudit',
        weekLabel: getWeekLabel(),
        completedAt: new Date().toISOString(),
        items: items.map(({ key, label, checked, status, notes }) => ({
          key,
          label,
          checked,
          status,
          notes,
        })),
      };

      const result = create('compliance', auditRecord);
      if (result.success) {
        setAuditHistory((prev) => [result.data, ...prev]);
        setCompleted(true);
        announceToScreenReader('Weekly audit completed and saved.');
      }
      setCompleting(false);
    }, 500);
  }, [items]);

  const weekLabel = getWeekLabel();

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-surface-2 rounded w-1/3" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-text">Weekly C-SNP Audit</h3>
            <p className="text-sm text-text-muted mt-1">
              Audit week: <span className="font-mono font-medium text-text">{weekLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleCompleteAudit}
            disabled={completing}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {completing ? 'Completing...' : 'Complete Audit'}
          </button>
        </div>

        {completed && (
          <div className="flex items-center gap-2 text-sm text-success bg-accent-fg rounded-btn px-4 py-3" role="status">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Weekly audit completed and saved successfully.
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.key}
              className="rounded-card bg-bg p-4 ring-1 ring-border space-y-3"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id={`audit-${item.key}`}
                  checked={item.checked}
                  onChange={() => toggleCheck(item.key)}
                  className="h-5 w-5 rounded border-border text-accent focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                />
                <label htmlFor={`audit-${item.key}`} className="text-sm font-medium text-text flex-1">
                  {item.label}
                </label>
                <select
                  value={item.status}
                  onChange={(e) => updateStatus(item.key, e.target.value)}
                  aria-label={`Status for ${item.label}`}
                  className="rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-xs text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                >
                  <option value="pending">Pending</option>
                  <option value="passed">Passed</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              <div>
                <label htmlFor={`notes-${item.key}`} className="sr-only">Notes for {item.label}</label>
                <input
                  id={`notes-${item.key}`}
                  type="text"
                  value={item.notes}
                  onChange={(e) => updateNotes(item.key, e.target.value)}
                  placeholder="Add notes..."
                  className="w-full rounded-btn bg-white ring-1 ring-border px-3 py-1.5 text-sm text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {auditHistory.length > 0 && (
        <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-4">
          <h3 className="font-display text-xl font-semibold text-text">Audit History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-3 font-medium text-text-muted">Week</th>
                  <th className="text-left py-3 px-3 font-medium text-text-muted">Completed</th>
                  <th className="text-left py-3 px-3 font-medium text-text-muted">Items Passed</th>
                  <th className="text-left py-3 px-3 font-medium text-text-muted">Items Failed</th>
                </tr>
              </thead>
              <tbody>
                {auditHistory.map((audit) => {
                  const passed = (audit.items || []).filter((i) => i.status === 'passed').length;
                  const failed = (audit.items || []).filter((i) => i.status === 'failed').length;
                  return (
                    <tr key={audit.id} className="border-b border-border last:border-0 hover:bg-bg transition-colors">
                      <td className="py-3 px-3 font-mono text-xs text-text">{audit.weekLabel}</td>
                      <td className="py-3 px-3 text-text-muted">
                        {new Date(audit.completedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-success font-medium">{passed}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={failed > 0 ? 'text-danger font-medium' : 'text-text-muted'}>{failed}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
