import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create } from '../../services/LocalStorageRepository';
import { submitClaim, processBilling } from '../../services/MockApi';
import { maskName, maskSSN } from '../../utils/PIIMaskingUtil';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const DIAGNOSIS_CODES = [
  'E11.9 - Type 2 DM',
  'I10 - Essential HTN',
  'J45.909 - Asthma',
  'M17.9 - Knee OA',
  'F32.9 - MDD',
  'E78.5 - Hyperlipidemia',
  'N18.3 - CKD Stage 3',
  'I25.10 - CAD',
];

const PROCEDURE_CODES = [
  '99213 - Office Visit Est',
  '99214 - Office Visit Est',
  '99283 - ER Visit',
  '80053 - CMP',
  '85025 - CBC',
  '93000 - ECG',
  '71045 - Chest X-Ray',
  '97110 - Therapeutic Exercise',
];

export function ClaimsProcessor() {
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState('');
  const [serviceDate, setServiceDate] = useState('');
  const [provider, setProvider] = useState('');
  const [diagnosisCode, setDiagnosisCode] = useState('');
  const [procedureCode, setProcedureCode] = useState('');
  const [chargeAmount, setChargeAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [billing, setBilling] = useState(false);
  const [claimResult, setClaimResult] = useState(null);
  const [billingResult, setBillingResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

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

  const handleSubmitClaim = useCallback(async (e) => {
    e.preventDefault();
    if (!selectedMember || !serviceDate || !provider || !diagnosisCode || !procedureCode || !chargeAmount) {
      setError('All fields are required.');
      return;
    }

    setError('');
    setSubmitting(true);
    setClaimResult(null);
    setBillingResult(null);

    try {
      const claimData = {
        memberId: selectedMember,
        serviceDate,
        provider,
        diagnosisCode,
        procedureCode,
        chargeAmount: parseFloat(chargeAmount),
      };

      const response = await submitClaim(claimData);

      if (response.success) {
        setClaimResult(response.data);
        const saved = create('claims', {
          ...claimData,
          claimId: response.data.claimId,
          status: response.data.status,
          amount: response.data.amount,
          memberResponsibility: response.data.memberResponsibility,
          adjudicationDate: response.data.adjudicationDate,
        });
        if (!saved.success) {
          console.warn('Failed to persist claim:', saved.error);
        }
        announceToScreenReader(`Claim ${response.data.claimId} submitted with status ${response.data.status}`);
      } else {
        setError(response.message || 'Claim submission failed.');
      }
    } catch (err) {
      setError('An unexpected error occurred during claim submission.');
    } finally {
      setSubmitting(false);
    }
  }, [selectedMember, serviceDate, provider, diagnosisCode, procedureCode, chargeAmount]);

  const handleProcessBilling = useCallback(async () => {
    if (!claimResult || !claimResult.claimId) return;

    setBilling(true);
    setBillingResult(null);
    setError('');

    try {
      const response = await processBilling(claimResult.claimId);
      if (response.success) {
        setBillingResult(response.data);
        announceToScreenReader(`Billing processed for claim ${claimResult.claimId}`);
      } else {
        setError(response.message || 'Billing processing failed.');
      }
    } catch {
      setError('An unexpected error occurred during billing.');
    } finally {
      setBilling(false);
    }
  }, [claimResult]);

  const selectedMemberData = members.find((m) => m.id === selectedMember);

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-surface-2 rounded w-1/3" />
          <div className="h-10 bg-surface-2 rounded" />
          <div className="h-10 bg-surface-2 rounded" />
          <div className="h-10 bg-surface-2 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmitClaim} className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
        <h3 className="font-display text-xl font-semibold text-text">Initiate Claim</h3>

        {error && (
          <div className="flex items-center gap-2 text-sm text-danger bg-red-50 rounded-btn px-4 py-3" role="alert">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <div>
          <label htmlFor="claim-member" className="block text-sm font-medium text-text mb-2">Member</label>
          <select
            id="claim-member"
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
            className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
            required
          >
            <option value="">Select a member...</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {maskName(m.name || m.firstName, m.id)} ({maskSSN(m.ssn)})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="claim-service-date" className="block text-sm font-medium text-text mb-2">Service Date</label>
            <input
              id="claim-service-date"
              type="date"
              value={serviceDate}
              onChange={(e) => setServiceDate(e.target.value)}
              className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
              required
            />
          </div>
          <div>
            <label htmlFor="claim-provider" className="block text-sm font-medium text-text mb-2">Provider</label>
            <input
              id="claim-provider"
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="Provider name or NPI"
              className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="claim-diagnosis" className="block text-sm font-medium text-text mb-2">Diagnosis Code (ICD-10)</label>
            <select
              id="claim-diagnosis"
              value={diagnosisCode}
              onChange={(e) => setDiagnosisCode(e.target.value)}
              className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
              required
            >
              <option value="">Select diagnosis...</option>
              {DIAGNOSIS_CODES.map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="claim-procedure" className="block text-sm font-medium text-text mb-2">Procedure Code (CPT/HCPCS)</label>
            <select
              id="claim-procedure"
              value={procedureCode}
              onChange={(e) => setProcedureCode(e.target.value)}
              className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
              required
            >
              <option value="">Select procedure...</option>
              {PROCEDURE_CODES.map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="claim-charge" className="block text-sm font-medium text-text mb-2">Charge Amount ($)</label>
          <input
            id="claim-charge"
            type="number"
            min="0"
            step="0.01"
            value={chargeAmount}
            onChange={(e) => setChargeAmount(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none transition-colors"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Submitting...
            </>
          ) : (
            'Submit Claim'
          )}
        </button>
      </form>

      {claimResult && (
        <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-4">
          <h3 className="font-display text-xl font-semibold text-text">Claim Result</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-card bg-bg p-4 ring-1 ring-border">
              <p className="text-sm text-text-muted">Claim ID</p>
              <p className="font-mono text-sm font-medium text-text">{claimResult.claimId}</p>
            </div>
            <div className="rounded-card bg-bg p-4 ring-1 ring-border">
              <p className="text-sm text-text-muted">Status</p>
              <p className={`text-sm font-semibold ${
                claimResult.status === 'paid' ? 'text-success' :
                claimResult.status === 'denied' ? 'text-danger' : 'text-warning'
              }`}>
                {claimResult.status.charAt(0).toUpperCase() + claimResult.status.slice(1)}
              </p>
            </div>
            <div className="rounded-card bg-bg p-4 ring-1 ring-border">
              <p className="text-sm text-text-muted">Amount</p>
              <p className="font-mono text-sm font-medium text-text">${claimResult.amount}</p>
            </div>
            <div className="rounded-card bg-bg p-4 ring-1 ring-border">
              <p className="text-sm text-text-muted">Member Responsibility</p>
              <p className="font-mono text-sm font-medium text-text">${claimResult.memberResponsibility}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleProcessBilling}
            disabled={billing}
            className="inline-flex items-center justify-center rounded-btn ring-1 ring-border bg-white text-text px-5 py-2.5 text-sm font-medium hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {billing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing...
              </>
            ) : (
              'Process Billing'
            )}
          </button>

          {billingResult && (
            <div className="rounded-card bg-accent-fg p-4 ring-1 ring-accent/20">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-success shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-text">
                  Billing processed — Invoice {billingResult.invoiceNumber} (ID: {billingResult.billingId})
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
