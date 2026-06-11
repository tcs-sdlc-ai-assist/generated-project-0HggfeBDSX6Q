import React, { useState, useEffect, useCallback } from 'react';
import { EligibilityForm } from '../components/eligibility/EligibilityForm';
import { getAll } from '../services/LocalStorageRepository';
import { maskPII } from '../utils/PIIMaskingUtil';

function EligibilitySkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
      <div className="space-y-3">
        <div className="h-10 w-72 rounded-card bg-surface animate-pulse ring-1 ring-border" />
        <div className="h-5 w-96 rounded-btn bg-surface animate-pulse ring-1 ring-border" />
      </div>
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6 animate-pulse">
        <div className="h-10 w-full rounded-btn bg-surface-2" />
        <div className="h-24 w-full rounded-btn bg-surface-2" />
        <div className="grid grid-cols-2 gap-6">
          <div className="h-10 rounded-btn bg-surface-2" />
          <div className="h-10 rounded-btn bg-surface-2" />
        </div>
        <div className="h-10 w-48 rounded-btn bg-surface-2" />
      </div>
    </div>
  );
}

function EmptyState({ onStart }) {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
      <header className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Eligibility Validation
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Validate member eligibility for CSNP using ICD-10 diagnosis codes.
        </p>
      </header>

      <div className="rounded-card bg-surface p-8 md:p-10 ring-1 ring-border text-center space-y-4">
        <div className="mx-auto w-16 h-16 rounded-full bg-accent-fg flex items-center justify-center">
          <svg
            className="w-8 h-8 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        </div>
        <h2 className="font-display text-2xl font-semibold text-text">
          Start an Eligibility Check
        </h2>
        <p className="text-text-muted leading-relaxed max-w-md mx-auto">
          Enter a member ID and their ICD-10 diagnosis codes to determine CSNP
          eligibility. All member data is masked for privacy.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none active:scale-[0.97] cursor-pointer"
        >
          Begin Validation
        </button>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
      <header className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Eligibility Validation
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Validate member eligibility for CSNP using ICD-10 diagnosis codes.
        </p>
      </header>

      <div
        className="rounded-card bg-danger/5 p-8 md:p-10 ring-1 ring-danger/20 text-center space-y-4"
        role="alert"
      >
        <div className="mx-auto w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-danger"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M12 3l9.66 16.5H2.34L12 3z"
            />
          </svg>
        </div>
        <h2 className="font-display text-2xl font-semibold text-text">
          Something Went Wrong
        </h2>
        <p className="text-text-muted leading-relaxed max-w-md mx-auto">
          {message || 'An unexpected error occurred while loading eligibility data.'}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none active:scale-[0.97] cursor-pointer"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

function ResultsPanel({ result, memberId }) {
  if (!result) return null;

  const maskedMemberId = maskPII(memberId, 'name', memberId);

  return (
    <div
      className={
        'rounded-card p-6 md:p-8 ring-1 space-y-6 ' +
        (result.eligible
          ? 'bg-success/5 ring-success/20'
          : 'bg-warning/5 ring-warning/20')
      }
      aria-live="polite"
      aria-label="Eligibility results"
    >
      {/* Header */}
      <div className="flex items-start gap-4">
        <div
          className={
            'w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ' +
            (result.eligible ? 'bg-success/10' : 'bg-warning/10')
          }
        >
          {result.eligible ? (
            <svg
              className="w-6 h-6 text-success"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg
              className="w-6 h-6 text-warning"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M12 3l9.66 16.5H2.34L12 3z"
              />
            </svg>
          )}
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-text">
            {result.eligible ? 'Eligible' : 'Not Eligible'}
          </h2>
          <p className="text-sm text-text-muted mt-1">
            Member: {maskedMemberId}
          </p>
        </div>
      </div>

      {/* Determination */}
      <p className="text-base leading-relaxed text-text">{result.determination}</p>

      {/* Conditions */}
      {result.conditions && result.conditions.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-text mb-3">
            Qualifying Conditions
          </h3>
          <div className="space-y-2">
            {result.conditions.map(function (cond) {
              return (
                <div
                  key={cond.code}
                  className="flex items-center justify-between rounded-btn bg-white px-4 py-2.5 ring-1 ring-border"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-medium tabular-nums text-text">
                      {cond.code}
                    </span>
                    <span className="text-sm text-text">{cond.description}</span>
                  </div>
                  <span className="text-xs font-medium text-text-muted">
                    {cond.condition}
                    {cond.priority === 1 && (
                      <span className="ml-1 text-accent">(Primary)</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        {result.effectiveDate && (
          <div>
            <span className="text-text-muted">Effective Date:</span>{' '}
            <span className="font-medium text-text">{result.effectiveDate}</span>
          </div>
        )}
        {result.retroDate && (
          <div>
            <span className="text-text-muted">Retro Date:</span>{' '}
            <span className="font-medium text-text">{result.retroDate}</span>
          </div>
        )}
        {result.needsReverification && (
          <div className="sm:col-span-2">
            <span className="inline-flex items-center gap-1.5 rounded-btn bg-warning/10 text-warning px-3 py-1 text-xs font-medium">
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01M12 3l9.66 16.5H2.34L12 3z"
                />
              </svg>
              Re-verification Recommended
            </span>
          </div>
        )}
      </div>

      {/* Warnings */}
      {result.warnings && result.warnings.length > 0 && (
        <div className="rounded-btn bg-warning/5 ring-1 ring-warning/20 px-4 py-3 space-y-1">
          <p className="text-sm font-medium text-warning">Warnings</p>
          <ul className="list-disc list-inside text-sm text-text-muted space-y-0.5">
            {result.warnings.map(function (w, i) {
              return <li key={i}>{w}</li>;
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function HistoryList({ history, onSelect }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="font-display text-xl font-semibold text-text">
        Recent Checks
      </h2>
      <div className="space-y-2">
        {history.slice(0, 5).map(function (record) {
          const r = record.result || {};
          return (
            <button
              key={record.id}
              type="button"
              onClick={function () {
                onSelect(record);
              }}
              className="w-full text-left rounded-card bg-surface p-4 ring-1 ring-border hover:shadow-lg hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={
                      'w-2.5 h-2.5 rounded-full flex-shrink-0 ' +
                      (r.eligible ? 'bg-success' : 'bg-warning')
                    }
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-text">
                    {maskPII(record.memberId, 'name', record.memberId)}
                  </span>
                </div>
                <span className="text-xs text-text-muted">
                  {new Date(record.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-1 text-xs text-text-muted truncate">
                {r.determination || 'No result'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Eligibility() {
  const [view, setView] = useState('empty');
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState(null);
  const [memberId, setMemberId] = useState('');
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(function () {
    try {
      const records = getAll('eligibility');
      setHistory(records);
      if (records.length > 0) {
        setView('empty');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load eligibility history.');
      setView('error');
    }
  }, []);

  useEffect(
    function () {
      loadHistory();
    },
    [loadHistory]
  );

  const handleStart = useCallback(function () {
    setView('form');
    setResult(null);
    setMemberId('');
  }, []);

  const handleResult = useCallback(
    function (eligibilityResult) {
      setResult(eligibilityResult);
      setView('success');
      loadHistory();
    },
    [loadHistory]
  );

  const handleRetry = useCallback(function () {
    setErrorMessage('');
    setView('empty');
    loadHistory();
  }, [loadHistory]);

  const handleSelectHistory = useCallback(function (record) {
    setMemberId(record.memberId);
    setResult(record.result);
    setView('success');
  }, []);

  if (view === 'loading') {
    return <EligibilitySkeleton />;
  }

  if (view === 'error') {
    return <ErrorState message={errorMessage} onRetry={handleRetry} />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-10">
      <header className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Eligibility Validation
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Validate member eligibility for CSNP using ICD-10 diagnosis codes.
        </p>
      </header>

      {view === 'empty' && history.length === 0 && (
        <div className="rounded-card bg-surface p-8 md:p-10 ring-1 ring-border text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-accent-fg flex items-center justify-center">
            <svg
              className="w-8 h-8 text-accent"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-semibold text-text">
            Start an Eligibility Check
          </h2>
          <p className="text-text-muted leading-relaxed max-w-md mx-auto">
            Enter a member ID and their ICD-10 diagnosis codes to determine CSNP
            eligibility. All member data is masked for privacy.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none active:scale-[0.97] cursor-pointer"
          >
            Begin Validation
          </button>
        </div>
      )}

      {(view === 'form' || view === 'empty') && (
        <EligibilityForm onResult={handleResult} />
      )}

      {view === 'success' && result && (
        <>
          <ResultsPanel result={result} memberId={memberId || (result.savedId ? 'member' : '')} />
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none active:scale-[0.97] cursor-pointer"
            >
              New Check
            </button>
          </div>
        </>
      )}

      <HistoryList history={history} onSelect={handleSelectHistory} />
    </div>
  );
}
