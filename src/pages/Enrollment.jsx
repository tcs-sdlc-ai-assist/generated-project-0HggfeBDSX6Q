import React, { useState, useEffect, useCallback } from 'react';
import { getAll } from '../services/LocalStorageRepository';
import { maskObject } from '../utils/PIIMaskingUtil';
import { EnrollmentIntake } from '../components/enrollment/EnrollmentIntake';

export default function Enrollment() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadEnrollments = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      const data = getAll('enrollments');
      setEnrollments(data);
    } catch (err) {
      setError('Failed to load enrollment history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleEnrollmentComplete = useCallback(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-12">
      <header className="space-y-4">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Enrollment Intake &amp; Processing
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Multi-channel enrollment with document validation, data enrichment, and CMS submission
        </p>
      </header>

      <EnrollmentIntake onComplete={handleEnrollmentComplete} />

      <section aria-labelledby="history-heading" className="space-y-6">
        <h2
          id="history-heading"
          className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-text"
        >
          Enrollment History
        </h2>

        {loading && (
          <div className="rounded-card bg-surface p-8 ring-1 ring-border space-y-4" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse bg-surface-2 rounded-btn h-16" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-card bg-surface p-6 ring-1 ring-border" role="alert">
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
              onClick={loadEnrollments}
              className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && enrollments.length === 0 && (
          <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center">
            <svg
              className="mx-auto w-12 h-12 text-text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="mt-4 text-text-muted text-sm">No enrollment records yet.</p>
            <p className="text-text-muted text-sm">
              Complete an enrollment above to see it here.
            </p>
          </div>
        )}

        {!loading && !error && enrollments.length > 0 && (
          <div className="space-y-4">
            {enrollments.map((enrollment) => {
              const masked = maskObject(enrollment, enrollment.memberId);
              return (
                <div
                  key={enrollment.id}
                  className="rounded-card bg-surface p-6 ring-1 ring-border hover:shadow-lg hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 motion-reduce:transition-none motion-reduce:transform-none"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="font-medium text-text">
                        {masked.memberName || masked.name || 'Unknown Member'}
                      </p>
                      <p className="text-sm text-text-muted mt-1">
                        Channel: {masked.channel || 'N/A'} &middot; Status:{' '}
                        {masked.status || 'N/A'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-text-muted">
                        {new Date(enrollment.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      {masked.submissionId && (
                        <p className="text-xs font-mono text-text-muted mt-1">
                          {masked.submissionId}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
