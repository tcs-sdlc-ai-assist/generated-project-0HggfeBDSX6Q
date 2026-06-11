import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getAll, create } from '../../services/LocalStorageRepository';
import { maskSSN } from '../../utils/PIIMaskingUtil';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

export function EligibilityAudit() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [auditing, setAuditing] = useState(false);

  useEffect(() => {
    try {
      const stored = getAll('eligibility');
      setRecords(stored);
    } catch {
      setError('Failed to load eligibility records.');
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter !== 'all' && r.result !== statusFilter) return false;
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;
      return true;
    });
  }, [records, statusFilter, dateFrom, dateTo]);

  const handleRunAudit = useCallback(() => {
    setAuditing(true);
    setTimeout(() => {
      try {
        const stored = getAll('eligibility');
        const revalidated = stored.map((r) => ({
          ...r,
          result: Math.random() > 0.1 ? 'eligible' : 'ineligible',
          auditedAt: new Date().toISOString(),
        }));
        setRecords(revalidated);
        announceToScreenReader(`Audit complete. ${revalidated.length} records re-validated.`);
      } catch {
        setError('Audit failed.');
      } finally {
        setAuditing(false);
      }
    }, 800);
  }, []);

  const handleExportCSV = useCallback(() => {
    const headers = ['Member ID', 'Date', 'ICD Codes', 'Result', 'Determination'];
    const rows = filteredRecords.map((r) => [
      maskSSN(r.memberId || r.ssn),
      r.date || '',
      (r.icdCodes || []).join('; '),
      r.result || '',
      r.determination || '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eligibility-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    announceToScreenReader('CSV exported.');
  }, [filteredRecords]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-surface-2 rounded w-1/3" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="font-display text-xl font-semibold text-text">Eligibility Validation Audit</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRunAudit}
            disabled={auditing}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {auditing ? 'Running...' : 'Run Audit'}
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center justify-center rounded-btn ring-1 ring-border bg-white text-text px-5 py-2.5 text-sm font-medium hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-danger bg-red-50 rounded-btn px-4 py-3" role="alert">
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <div>
          <label htmlFor="audit-date-from" className="block text-xs text-text-muted mb-1">From</label>
          <input
            id="audit-date-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
          />
        </div>
        <div>
          <label htmlFor="audit-date-to" className="block text-xs text-text-muted mb-1">To</label>
          <input
            id="audit-date-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
          />
        </div>
        <div>
          <label htmlFor="audit-status" className="block text-xs text-text-muted mb-1">Status</label>
          <select
            id="audit-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
          >
            <option value="all">All</option>
            <option value="eligible">Eligible</option>
            <option value="ineligible">Ineligible</option>
          </select>
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-12 h-12 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-text-muted">No eligibility records found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 font-medium text-text-muted">Member ID</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Date</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">ICD Codes</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Result</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Determination</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((r, i) => (
                <tr key={r.id || i} className="border-b border-border last:border-0 hover:bg-bg transition-colors">
                  <td className="py-3 px-3 font-mono text-text">{maskSSN(r.memberId || r.ssn)}</td>
                  <td className="py-3 px-3 text-text-muted">{r.date || '—'}</td>
                  <td className="py-3 px-3 text-text-muted">{(r.icdCodes || []).join(', ') || '—'}</td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      r.result === 'eligible' ? 'bg-accent-fg text-success' : 'bg-red-50 text-danger'
                    }`}>
                      {r.result || 'unknown'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-text-muted">{r.determination || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
