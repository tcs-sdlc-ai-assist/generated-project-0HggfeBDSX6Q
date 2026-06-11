import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getAll, update } from '../../services/LocalStorageRepository';
import { maskSSN, maskName } from '../../utils/PIIMaskingUtil';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const REFERENCE_DATE = new Date('2024-06-11');
const MS_PER_DAY = 86400000;

export function AnnualReverification() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reverifying, setReverifying] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(null);
  const [resultsSummary, setResultsSummary] = useState(null);

  useEffect(() => {
    try {
      const allMembers = getAll('members');
      setMembers(allMembers);
    } catch {
      setError('Failed to load members.');
    } finally {
      setLoading(false);
    }
  }, []);

  const needsReverification = useMemo(() => {
    return members.filter((m) => {
      if (!m.effectiveDate && !m.createdAt) return false;
      const effDate = new Date(m.effectiveDate || m.createdAt);
      const daysSince = Math.floor((REFERENCE_DATE - effDate) / MS_PER_DAY);
      return daysSince > 365;
    }).map((m) => {
      const effDate = new Date(m.effectiveDate || m.createdAt);
      const daysSince = Math.floor((REFERENCE_DATE - effDate) / MS_PER_DAY);
      return { ...m, daysSince, effectiveDateDisplay: effDate.toISOString().slice(0, 10) };
    });
  }, [members]);

  const handleReverifyOne = useCallback(async (memberId) => {
    setError('');
    try {
      await new Promise((r) => setTimeout(r, 400));
      const success = Math.random() > 0.15;
      update('members', memberId, {
        reverifiedAt: new Date().toISOString(),
        reverifiedStatus: success ? 'verified' : 'failed',
      });
      setMembers((prev) =>
        prev.map((m) =>
          m.id === memberId
            ? { ...m, reverifiedAt: new Date().toISOString(), reverifiedStatus: success ? 'verified' : 'failed' }
            : m
        )
      );
      announceToScreenReader(`Member ${memberId} re-verification ${success ? 'passed' : 'failed'}.`);
    } catch {
      setError('Re-verification failed.');
    }
  }, []);

  const handleReverifyAll = useCallback(async () => {
    setReverifying(true);
    setBulkProgress({ current: 0, total: needsReverification.length });
    setError('');
    let passed = 0;
    let failed = 0;

    for (let i = 0; i < needsReverification.length; i++) {
      const m = needsReverification[i];
      try {
        await new Promise((r) => setTimeout(r, 200));
        const success = Math.random() > 0.15;
        update('members', m.id, {
          reverifiedAt: new Date().toISOString(),
          reverifiedStatus: success ? 'verified' : 'failed',
        });
        if (success) passed++; else failed++;
        setBulkProgress({ current: i + 1, total: needsReverification.length });
      } catch {
        failed++;
      }
    }

    setMembers((prev) =>
      prev.map((m) => {
        const found = needsReverification.find((n) => n.id === m.id);
        if (found) {
          return { ...m, reverifiedAt: new Date().toISOString(), reverifiedStatus: m.reverifiedStatus || 'verified' };
        }
        return m;
      })
    );

    setResultsSummary({ passed, failed, total: needsReverification.length });
    setReverifying(false);
    setBulkProgress(null);
    announceToScreenReader(`Bulk re-verification complete: ${passed} passed, ${failed} failed.`);
  }, [needsReverification]);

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
    <section className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-text">Annual Re-Verification</h3>
          <p className="text-sm text-text-muted mt-1">
            {needsReverification.length} member(s) require re-verification (effective date &gt; 365 days ago).
          </p>
        </div>
        <button
          type="button"
          onClick={handleReverifyAll}
          disabled={reverifying || needsReverification.length === 0}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {reverifying ? 'Re-verifying...' : 'Re-verify All'}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-danger bg-red-50 rounded-btn px-4 py-3" role="alert">
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {bulkProgress && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-text-muted">
            <span>Re-verifying members...</span>
            <span>{bulkProgress.current} / {bulkProgress.total}</span>
          </div>
          <div className="w-full bg-surface-2 rounded-full h-2 overflow-hidden">
            <div
              className="bg-accent h-full rounded-full transition-all duration-300"
              style={{ width: `${(bulkProgress.current / bulkProgress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {resultsSummary && (
        <div className="rounded-card bg-accent-fg p-4 ring-1 ring-accent/20">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-success shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-text">
              Re-verification complete: <span className="font-semibold text-success">{resultsSummary.passed} passed</span>
              {resultsSummary.failed > 0 && (
                <>, <span className="font-semibold text-danger">{resultsSummary.failed} failed</span></>
              )}{" "}
              out of {resultsSummary.total}.
            </p>
          </div>
        </div>
      )}

      {needsReverification.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-12 h-12 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-text-muted">All members are up to date. No re-verification needed.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 font-medium text-text-muted">Member ID</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Effective Date</th>
                <th className="text-right py-3 px-3 font-medium text-text-muted">Days Since</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Status</th>
                <th className="text-right py-3 px-3 font-medium text-text-muted">Action</th>
              </tr>
            </thead>
            <tbody>
              {needsReverification.map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0 hover:bg-bg transition-colors">
                  <td className="py-3 px-3 font-mono text-text">{maskSSN(m.ssn)}</td>
                  <td className="py-3 px-3 text-text-muted">{m.effectiveDateDisplay}</td>
                  <td className="py-3 px-3 text-right font-mono text-text-muted">{m.daysSince}</td>
                  <td className="py-3 px-3">
                    {m.reverifiedStatus ? (
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        m.reverifiedStatus === 'verified' ? 'bg-accent-fg text-success' : 'bg-red-50 text-danger'
                      }`}>
                        {m.reverifiedStatus}
                      </span>
                    ) : (
                      <span className="text-warning text-xs font-medium">Pending</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleReverifyOne(m.id)}
                      disabled={!!m.reverifiedStatus}
                      className="inline-flex items-center rounded-btn ring-1 ring-border bg-white text-text px-3 py-1.5 text-xs font-medium hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {m.reverifiedStatus ? 'Done' : 'Re-verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
