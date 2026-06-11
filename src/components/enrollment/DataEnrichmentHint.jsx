import React, { useState, useEffect, useCallback } from 'react';
import { enrichMemberData } from '../../services/MockApi';

export function DataEnrichmentHint({ memberData, onComplete }) {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fetchEnrichment = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await enrichMemberData(memberData);
      setResult(response);
      if (onComplete) onComplete(response);
    } catch (err) {
      setError('Enrichment service unavailable.');
    } finally {
      setLoading(false);
    }
  }, [memberData, onComplete]);

  useEffect(() => {
    fetchEnrichment();
  }, [fetchEnrichment]);

  if (loading) {
    return (
      <div className="rounded-card bg-bg p-6 ring-1 ring-border space-y-4" aria-busy="true">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-surface-2 rounded-btn w-3/4" />
          <div className="h-4 bg-surface-2 rounded-btn w-1/2" />
          <div className="h-4 bg-surface-2 rounded-btn w-2/3" />
          <div className="h-4 bg-surface-2 rounded-btn w-1/3" />
        </div>
        <p className="text-sm text-text-muted">Enriching member data via ICoE...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-card bg-bg p-6 ring-1 ring-border border-l-4 border-l-danger"
        role="alert"
      >
        <div className="flex items-center gap-3 text-danger">
          <svg
            className="w-5 h-5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm font-medium">{error}</p>
        </div>
        <button
          type="button"
          onClick={fetchEnrichment}
          className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!result || !result.success) {
    return (
      <div
        className="rounded-card bg-bg p-6 ring-1 ring-border border-l-4 border-l-warning"
        role="alert"
      >
        <div className="flex items-center gap-3 text-warning">
          <svg
            className="w-5 h-5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm font-medium">
            {result?.message || 'Enrichment did not complete successfully.'}
          </p>
        </div>
        <button
          type="button"
          onClick={fetchEnrichment}
          className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const data = result.data;

  return (
    <div className="rounded-card bg-bg p-6 ring-1 ring-border border-l-4 border-l-accent space-y-4">
      <div className="flex items-center gap-3">
        <svg
          className="w-5 h-5 text-accent flex-shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="text-sm font-medium text-text">ICoE Data Enrichment Complete</p>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <dt className="text-xs text-text-muted">Risk Score</dt>
          <dd className="mt-1 text-sm font-medium text-text">{data.riskScore}/100</dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">Predicted Utilization</dt>
          <dd className="mt-1 text-sm font-medium text-text capitalize">
            {data.predictedUtilization}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">Chronic Conditions</dt>
          <dd className="mt-1 text-sm text-text">
            {data.chronicConditions?.join(', ') || 'None'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">Care Gaps</dt>
          <dd className="mt-1 text-sm text-text">{data.careGaps?.join(', ') || 'None'}</dd>
        </div>
      </dl>

      <p className="text-xs text-text-muted">
        Enriched by {data.enrichedBy} at {new Date(data.enrichedAt).toLocaleString()}
      </p>
    </div>
  );
}
