import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create } from '../../services/LocalStorageRepository';
import { ChannelSelector } from './ChannelSelector';
import { DocumentUpload } from './DocumentUpload';
import { DataEnrichmentHint } from './DataEnrichmentHint';
import { CMSSubmissionHint } from './CMSSubmissionHint';
import { TRRResponseHint } from './TRRResponseHint';

const STEPS = [
  { num: 1, label: 'Channel & Member' },
  { num: 2, label: 'Documents' },
  { num: 3, label: 'Enrichment' },
  { num: 4, label: 'CMS Submit' },
  { num: 5, label: 'TRR Response' },
];

export function EnrollmentIntake({ onComplete }) {
  const [step, setStep] = useState(1);
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [manualMemberName, setManualMemberName] = useState('');
  const [channel, setChannel] = useState(null);
  const [docValidationResult, setDocValidationResult] = useState(null);
  const [enrichmentResult, setEnrichmentResult] = useState(null);
  const [cmsResult, setCmsResult] = useState(null);
  const [trrResult, setTrrResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    try {
      const data = getAll('members');
      setMembers(Array.isArray(data) ? data : []);
    } catch {
      setMembers([]);
    }
  }, []);

  const selectedMember = members.find((m) => m.id === selectedMemberId) || null;

  const canAdvanceFromStep1 = channel && (selectedMemberId || manualMemberName.trim());
  const canAdvanceFromStep2 =
    docValidationResult &&
    Array.isArray(docValidationResult) &&
    docValidationResult.every((d) => d.status === 'valid');
  const canAdvanceFromStep3 = enrichmentResult && enrichmentResult.success;
  const canAdvanceFromStep4 = cmsResult && cmsResult.success;
  const canAdvanceFromStep5 = trrResult && trrResult.success;

  const canAdvance = useCallback(() => {
    switch (step) {
      case 1:
        return canAdvanceFromStep1;
      case 2:
        return canAdvanceFromStep2;
      case 3:
        return canAdvanceFromStep3;
      case 4:
        return canAdvanceFromStep4;
      case 5:
        return canAdvanceFromStep5;
      default:
        return false;
    }
  }, [
    step,
    canAdvanceFromStep1,
    canAdvanceFromStep2,
    canAdvanceFromStep3,
    canAdvanceFromStep4,
    canAdvanceFromStep5,
  ]);

  const handleNext = useCallback(() => {
    if (step < 5) setStep((s) => s + 1);
  }, [step]);

  const handleBack = useCallback(() => {
    if (step > 1) setStep((s) => s - 1);
  }, [step]);

  const handleSubmitEnrollment = useCallback(async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const memberName = selectedMember
        ? [selectedMember.firstName, selectedMember.lastName].filter(Boolean).join(' ') ||
          'Unknown Member'
        : manualMemberName.trim();

      const enrollmentData = {
        memberId: selectedMemberId || `manual-${Date.now()}`,
        memberName,
        channel,
        documents: docValidationResult,
        enrichment: enrichmentResult?.data,
        cmsSubmission: cmsResult?.data,
        trrResponse: trrResult?.data,
        status: trrResult?.data?.status === 'accepted' ? 'completed' : 'rejected',
      };

      const result = create('enrollments', enrollmentData);
      if (!result.success) {
        setSubmitError(result.error || 'Failed to save enrollment.');
        return;
      }

      setStep(1);
      setSelectedMemberId('');
      setManualMemberName('');
      setChannel(null);
      setDocValidationResult(null);
      setEnrichmentResult(null);
      setCmsResult(null);
      setTrrResult(null);
      if (onComplete) onComplete();
    } catch (err) {
      setSubmitError('An unexpected error occurred while saving enrollment.');
    } finally {
      setIsSubmitting(false);
    }
  }, [
    selectedMemberId,
    selectedMember,
    manualMemberName,
    channel,
    docValidationResult,
    enrichmentResult,
    cmsResult,
    trrResult,
    onComplete,
  ]);

  const memberForEnrichment = selectedMember || { name: manualMemberName.trim() || 'Manual Entry' };

  return (
    <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-8">
      <nav aria-label="Enrollment progress" className="space-y-3">
        <p className="text-sm font-medium text-text-muted">
          Step {step} of {STEPS.length}
        </p>
        <div className="flex gap-2" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={5}>
          {STEPS.map((s) => (
            <div
              key={s.num}
              className={`flex-1 h-2 rounded-full transition-colors duration-200 ${
                s.num <= step ? 'bg-accent' : 'bg-surface-2'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-text-muted">
          {STEPS.map((s) => (
            <span
              key={s.num}
              className={s.num === step ? 'text-accent font-medium' : ''}
            >
              {s.label}
            </span>
          ))}
        </div>
      </nav>

      {step === 1 && (
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-text">Select Member</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="member-select" className="block text-sm font-medium text-text mb-2">
                  Existing Member
                </label>
                <select
                  id="member-select"
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full rounded-btn bg-bg ring-1 ring-border px-4 py-2.5 text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
                >
                  <option value="">-- Select a member --</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {[m.firstName, m.lastName].filter(Boolean).join(' ')} ({m.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-text-muted font-medium">OR</span>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div>
                <label htmlFor="manual-name" className="block text-sm font-medium text-text mb-2">
                  Manual Entry (Name)
                </label>
                <input
                  id="manual-name"
                  type="text"
                  value={manualMemberName}
                  onChange={(e) => setManualMemberName(e.target.value)}
                  placeholder="Enter member name"
                  className="w-full rounded-btn bg-bg ring-1 ring-border px-4 py-2.5 text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-text">Enrollment Channel</h2>
            <ChannelSelector value={channel} onChange={setChannel} />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">Document Upload</h2>
          <DocumentUpload onValidationComplete={setDocValidationResult} />
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">Data Enrichment</h2>
          <DataEnrichmentHint
            memberData={memberForEnrichment}
            onComplete={(result) => setEnrichmentResult(result)}
          />
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">CMS Submission</h2>
          <CMSSubmissionHint
            enrollmentData={{
              member: memberForEnrichment,
              channel,
              enrichment: enrichmentResult?.data,
            }}
            onComplete={(result) => setCmsResult(result)}
          />
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">TRR Response</h2>
          <TRRResponseHint
            enrollmentId={
              cmsResult?.data?.submissionId || `ENR-${Date.now().toString(36).toUpperCase()}`
            }
            onComplete={(result) => setTrrResult(result)}
          />
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <button
          type="button"
          onClick={handleBack}
          disabled={step === 1}
          className="inline-flex items-center justify-center rounded-btn ring-1 ring-border bg-bg text-text px-5 py-2.5 text-sm font-medium hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Back
        </button>

        {step < 5 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={!canAdvance()}
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmitEnrollment}
            disabled={!canAdvance() || isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-btn bg-accent text-accent-fg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting && (
              <svg
                className="animate-spin w-4 h-4"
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
            )}
            {isSubmitting ? 'Submitting...' : 'Submit Enrollment'}
          </button>
        )}
      </div>

      {submitError && (
        <div className="flex items-center gap-2 text-sm text-danger" role="alert">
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
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {submitError}
        </div>
      )}
    </div>
  );
}
