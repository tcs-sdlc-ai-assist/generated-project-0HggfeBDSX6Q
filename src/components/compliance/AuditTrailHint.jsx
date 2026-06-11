import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getAll } from '../../services/LocalStorageRepository';

function generateMockAuditLogs() {
  const collections = ['members', 'providers', 'claims', 'enrollments', 'benefits', 'carePrograms', 'referrals', 'compliance'];
  const actions = ['CREATE', 'UPDATE', 'DELETE', 'READ', 'SUBMIT', 'APPROVE', 'REJECT'];
  const logs = [];

  for (const coll of collections) {
    const records = getAll(coll);
    for (const record of records.slice(0, 5)) {
      const action = actions[Math.floor(Math.random() * actions.length)];
      const timestamp = new Date(
        Date.now() - Math.floor(Math.random() * 7 * 86400000)
      ).toISOString();
      logs.push({
        id: `audit-${coll}-${record.id}-${timestamp}`,
        timestamp,
        action,
        entity: coll,
        entityId: record.id,
        user: 'System',
        details: `${action} operation on ${coll} record`,
      });
    }
  }

  logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return logs.slice(0, 50);
}

export function AuditTrailHint() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    try {
      const generated = generateMockAuditLogs();
      setLogs(generated);
    } catch {
      // empty
    } finally {
      setLoading(false);
    }
  }, []);

  const entityTypes = useMemo(() => {
    const types = new Set(logs.map((l) => l.entity));
    return ['all', ...Array.from(types).sort()];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (entityFilter !== 'all' && l.entity !== entityFilter) return false;
      if (dateFrom && l.timestamp < dateFrom) return false;
      if (dateTo && l.timestamp.slice(0, 10) > dateTo) return false;
      return true;
    });
  }, [logs, entityFilter, dateFrom, dateTo]);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-surface-2 rounded w-1/3" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 bg-surface-2 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
      <div>
        <h3 className="font-display text-xl font-semibold text-text">Audit Trail</h3>
        <p className="text-sm text-text-muted mt-1">
          Simulated audit log entries generated from localStorage operations.
        </p>
      </div>

      <div className="rounded-card bg-amber-50 p-4 ring-1 ring-amber-200">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-warning shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-text">
            Audit trails are simulated for demo purposes. No real audit logging is performed.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div>
          <label htmlFor="audit-entity" className="block text-xs text-text-muted mb-1">Entity Type</label>
          <select
            id="audit-entity"
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
          >
            {entityTypes.map((t) => (
              <option key={t} value={t}>{t === 'all' ? 'All Entities' : t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="audit-trail-from" className="block text-xs text-text-muted mb-1">From</label>
          <input
            id="audit-trail-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
          />
        </div>
        <div>
          <label htmlFor="audit-trail-to" className="block text-xs text-text-muted mb-1">To</label>
          <input
            id="audit-trail-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-btn bg-white ring-1 ring-border px-3 py-2 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
          />
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-text-muted">No audit log entries match the current filters.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 font-medium text-text-muted">Timestamp</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Action</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Entity</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">User</th>
                <th className="text-left py-3 px-3 font-medium text-text-muted">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id} className="border-b border-border last:border-0 hover:bg-bg transition-colors">
                  <td className="py-3 px-3 font-mono text-xs text-text-muted whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      log.action === 'CREATE' || log.action === 'APPROVE' ? 'bg-accent-fg text-success' :
                      log.action === 'DELETE' || log.action === 'REJECT' ? 'bg-red-50 text-danger' :
                      'bg-surface-2 text-text-muted'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-text">{log.entity}</td>
                  <td className="py-3 px-3 text-text-muted">{log.user}</td>
                  <td className="py-3 px-3 text-text-muted max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
