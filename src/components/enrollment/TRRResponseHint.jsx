import React, { useState, useEffect, useCallback } from 'react';
import { processTRR } from '../../services/MockApi';

export function TRRResponseHint({ enrollmentId, onComplete }) {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fetchTRR = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await processTRR(enrollmentId);
      setResult(response);
      if (onComplete) onComplete(response);
    } catch (err) {
      setError('TRR processing service unavailable.');
    } finally {
      setLoading(false);
    }
  }, [enrollmentId, onComplete]);

  useEffect(() => {
    fetchTRR();
  }, [fetchTRR]);

  if (loading) {
    return (
      <div className="rounded-card bg-bg p-6 ring-1 ring-border space-y-4" aria-busy="true">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-surface-2 rounded-btn w-3/4" />
          <div className="h-4 bg-surface-2 rounded-btn w-1/2" />
          <div className="h-4 bg-surface-2 rounded-btn w-2/3" />
        </div>
        <p className="text-sm text-text-muted">Processing TRR response...</p>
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
          onClick={fetchTRR}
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
          <p className="text-sm font-medium">
            {result?.message || 'TRR processing failed.'}
          </p>
        </div>
        <button
          type="button"
          onClick={fetchTRR}
          className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const data = result.data;
  const isAccepted = data.status === 'accepted';

  return (
    <div
      className={`rounded-card bg-bg p-6 ring-1 ring-border border-l-4 ${
        isAccepted ? 'border-l-success' : 'border-l-danger'
      } space-y-4`}
    >
      <div className="flex items-center gap-3">
        {isAccepted ? (
          <svg
            className="w-5 h-5 text-success flex-shrink-0"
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
        ) : (
          <svg
            className="w-5 h-5 text-danger flex-shrink-0"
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
        )}
        <p className="text-sm font-medium text-text">
          TRR Response:{' '}
          <span className={isAccepted ? 'text-success' : 'text-danger'}>
            {data.status}
          </span>
        </p>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <dt className="text-xs text-text-muted">TRR ID</dt>
          <dd className="mt-1 text-sm font-mono text-text">{data.trrId}</dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">Enrollment ID</dt>
          <dd className="mt-1 text-sm font-mono text-text">{data.enrollmentId}</dd>
        </div>
      </dl>

      <div>
        <dt className="text-xs text-text-muted">Reason</dt>
        <dd className={`mt-1 text-sm ${isAccepted ? 'text-text' : 'text-danger'}`}>
          {data.reason}
        </dd>
      </div>

      {!isAccepted && (
        <div className="rounded-btn bg-warning/10 p-4 ring-1 ring-warning/30">
          <p className="text-sm font-medium text-warning">Action Required</p>
          <p className="text-sm text-text mt-1">
            Member eligibility could not be verified. Please verify the member&apos;s CMS
            records and resubmit.
          </p>
        </div>
      )}

      <p className="text-xs text-text-muted">
        Processed at {new Date(data.processedAt).toLocaleString()}
      </p>
    </div>
  );
}
