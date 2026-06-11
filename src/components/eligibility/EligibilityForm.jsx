import React, { useState, useCallback, useRef } from 'react';
import { ICDCodeInput } from './ICDCodeInput';
import { evaluateEligibility } from './EligibilityRuleEngine';
import { create } from '../../services/LocalStorageRepository';
import { maskPII } from '../../utils/PIIMaskingUtil';
import { announceToScreenReader, focusFirstInvalid } from '../../utils/AccessibilityHelper';

/**
 * EligibilityForm — collects member data and ICD-10 codes, runs the rule
 * engine, and persists results.
 *
 * @param {{ onResult: (result: object) => void }} props
 */
export function EligibilityForm({ onResult }) {
  const [memberId, setMemberId] = useState('');
  const [icdCodes, setIcdCodes] = useState([]);
  const [effectiveDate, setEffectiveDate] = useState('');
  const [retroDate, setRetroDate] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const formRef = useRef(null);

  const memberIdErrorId = 'elig-member-id-error';
  const icdErrorId = 'elig-icd-error';
  const effectiveDateErrorId = 'elig-eff-date-error';
  const retroDateErrorId = 'elig-retro-date-error';

  const validate = useCallback(
    function () {
      const next = {};

      if (!memberId.trim()) {
        next.memberId = 'Member ID is required.';
      } else if (!/^[A-Za-z0-9-]{3,20}$/.test(memberId.trim())) {
        next.memberId = 'Member ID must be 3–20 alphanumeric characters.';
      }

      if (icdCodes.length === 0) {
        next.icdCodes = 'At least one ICD-10 code is required.';
      }

      if (!effectiveDate) {
        next.effectiveDate = 'Effective date is required.';
      }

      if (retroDate && effectiveDate) {
        const effective = new Date(effectiveDate);
        const retro = new Date(retroDate);
        if (retro.getTime() > effective.getTime()) {
          next.retroDate = 'Retro date cannot be after effective date.';
        }
      }

      setErrors(next);
      return Object.keys(next).length === 0;
    },
    [memberId, icdCodes, effectiveDate, retroDate]
  );

  const handleSubmit = useCallback(
    async function (e) {
      e.preventDefault();
      setFormError(null);

      if (!validate()) {
        announceToScreenReader('Form has validation errors. Please correct them.', 'assertive');
        if (formRef.current) focusFirstInvalid(formRef.current);
        return;
      }

      setSubmitting(true);

      try {
        const memberData = { id: memberId.trim() };
        const result = evaluateEligibility(memberData, icdCodes, effectiveDate, retroDate || null);

        const record = {
          memberId: memberId.trim(),
          icdCodes,
          effectiveDate,
          retroDate: retroDate || null,
          result,
        };

        const saved = create('eligibility', record);
        if (!saved.success) {
          throw new Error(saved.error || 'Failed to save eligibility check.');
        }

        announceToScreenReader(
          result.eligible
            ? 'Eligibility check complete. Member is eligible.'
            : 'Eligibility check complete. Member is not eligible.',
          'polite'
        );

        onResult({ ...result, savedId: saved.data.id });
      } catch (err) {
        setFormError(err.message || 'An unexpected error occurred.');
        announceToScreenReader('Eligibility check failed.', 'assertive');
      } finally {
        setSubmitting(false);
      }
    },
    [memberId, icdCodes, effectiveDate, retroDate, validate, onResult]
  );

  const handleReset = useCallback(
    function () {
      setMemberId('');
      setIcdCodes([]);
      setEffectiveDate('');
      setRetroDate('');
      setErrors({});
      setFormError(null);
    },
    []
  );

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-card bg-white p-6 md:p-8 ring-1 ring-border space-y-6"
      aria-label="Eligibility validation form"
    >
      {formError && (
        <div
          className="rounded-btn bg-danger/10 border border-danger/30 px-4 py-3 flex items-start gap-3"
          role="alert"
        >
          <svg
            className="w-5 h-5 text-danger flex-shrink-0 mt-0.5"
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
          <div>
            <p className="text-sm font-medium text-danger">{formError}</p>
            <button
              type="button"
              className="mt-1 text-sm text-danger underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 rounded-btn"
              onClick={function () {
                setFormError(null);
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Member ID */}
      <div>
        <label
          htmlFor="elig-member-id"
          className="block text-sm font-medium text-text mb-2"
        >
          Member ID
        </label>
        <input
          id="elig-member-id"
          type="text"
          className={
            'w-full rounded-btn bg-white ring-1 px-4 py-2.5 text-base leading-relaxed shadow-sm transition-colors focus:ring-2 focus:ring-focus focus:outline-none ' +
            (errors.memberId ? 'ring-danger' : 'ring-border')
          }
          value={memberId}
          onChange={function (e) {
            setMemberId(e.target.value);
            if (errors.memberId) setErrors(function (prev) {
              var next = { ...prev };
              delete next.memberId;
              return next;
            });
          }}
          placeholder="e.g., MEM-12345"
          aria-label="Member ID"
          aria-describedby={errors.memberId ? memberIdErrorId : undefined}
          aria-invalid={errors.memberId ? 'true' : undefined}
          maxLength={20}
        />
        {errors.memberId && (
          <p id={memberIdErrorId} className="mt-1 text-sm text-danger flex items-center gap-1" role="alert">
            <svg
              className="w-4 h-4 flex-shrink-0"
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
            {errors.memberId}
          </p>
        )}
        <p className="mt-1 text-sm text-text-muted">
          Displayed as: {memberId ? maskPII(memberId, 'name', memberId) : '—'}
        </p>
      </div>

      {/* ICD-10 Codes */}
      <div>
        <label
          htmlFor="elig-icd-codes"
          className="block text-sm font-medium text-text mb-2"
        >
          ICD-10 Diagnosis Codes
        </label>
        <ICDCodeInput
          id="elig-icd-codes"
          value={icdCodes}
          onChange={function (codes) {
            setIcdCodes(codes);
            if (errors.icdCodes && codes.length > 0) {
              setErrors(function (prev) {
                var next = { ...prev };
                delete next.icdCodes;
                return next;
              });
            }
          }}
        />
        {errors.icdCodes && (
          <p id={icdErrorId} className="mt-1 text-sm text-danger flex items-center gap-1" role="alert">
            <svg
              className="w-4 h-4 flex-shrink-0"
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
            {errors.icdCodes}
          </p>
        )}
      </div>

      {/* Date fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="elig-effective-date"
            className="block text-sm font-medium text-text mb-2"
          >
            Effective Date
          </label>
          <input
            id="elig-effective-date"
            type="date"
            className={
              'w-full rounded-btn bg-white ring-1 px-4 py-2.5 text-base leading-relaxed shadow-sm transition-colors focus:ring-2 focus:ring-focus focus:outline-none ' +
              (errors.effectiveDate ? 'ring-danger' : 'ring-border')
            }
            value={effectiveDate}
            onChange={function (e) {
              setEffectiveDate(e.target.value);
              if (errors.effectiveDate) setErrors(function (prev) {
                var next = { ...prev };
                delete next.effectiveDate;
                return next;
              });
            }}
            aria-label="Effective date"
            aria-describedby={errors.effectiveDate ? effectiveDateErrorId : undefined}
            aria-invalid={errors.effectiveDate ? 'true' : undefined}
          />
          {errors.effectiveDate && (
            <p id={effectiveDateErrorId} className="mt-1 text-sm text-danger flex items-center gap-1" role="alert">
              <svg
                className="w-4 h-4 flex-shrink-0"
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
              {errors.effectiveDate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="elig-retro-date"
            className="block text-sm font-medium text-text mb-2"
          >
            Retro Date{' '}
            <span className="text-text-muted font-normal">(optional)</span>
          </label>
          <input
            id="elig-retro-date"
            type="date"
            className={
              'w-full rounded-btn bg-white ring-1 px-4 py-2.5 text-base leading-relaxed shadow-sm transition-colors focus:ring-2 focus:ring-focus focus:outline-none ' +
              (errors.retroDate ? 'ring-danger' : 'ring-border')
            }
            value={retroDate}
            onChange={function (e) {
              setRetroDate(e.target.value);
              if (errors.retroDate) setErrors(function (prev) {
                var next = { ...prev };
                delete next.retroDate;
                return next;
              });
            }}
            aria-label="Retro date"
            aria-describedby={errors.retroDate ? retroDateErrorId : undefined}
            aria-invalid={errors.retroDate ? 'true' : undefined}
          />
          {errors.retroDate && (
            <p id={retroDateErrorId} className="mt-1 text-sm text-danger flex items-center gap-1" role="alert">
              <svg
                className="w-4 h-4 flex-shrink-0"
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
              {errors.retroDate}
            </p>
          )}
          <p className="mt-1 text-sm text-text-muted">
            Cannot be more than 90 days before effective date.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {submitting ? (
            <>
              <svg
                className="w-4 h-4 mr-2 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Validating...
            </>
          ) : (
            'Validate Eligibility'
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center rounded-btn ring-1 ring-border bg-white hover:bg-surface text-text px-5 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-150 active:scale-[0.97] cursor-pointer"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
