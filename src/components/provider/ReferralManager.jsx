import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getAll, getById, create, update, seedIfEmpty } from '../../services/LocalStorageRepository';
import { maskName } from '../../utils/PIIMaskingUtil';
import { validateReferral, getOutOfNetworkMessage } from '../../services/NetworkRestrictionService';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const SPECIALTIES = [
  'Cardiology',
  'Endocrinology',
  'Pulmonology',
  'Nephrology',
  'Psychiatry',
  'Neurology',
  'Primary Care',
  'Internal Medicine',
];

const URGENCIES = ['routine', 'urgent', 'stat'];

const STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  denied: 'Denied',
  completed: 'Completed',
};

const STATUS_STYLES = {
  pending: 'bg-warning/10 text-warning',
  approved: 'bg-accent-fg text-success',
  denied: 'bg-danger/10 text-danger',
  completed: 'bg-surface-2 text-text-muted',
};

export default function ReferralManager() {
  const [members, setMembers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    memberId: '',
    fromProviderId: '',
    specialty: 'Cardiology',
    toProviderId: '',
    reason: '',
    urgency: 'routine',
  });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const allMembers = getAll('members');
      const allProviders = getAll('providers');
      const allReferrals = getAll('referrals').filter((r) => r.type !== 'pcp_assignment');
      setMembers(allMembers);
      setProviders(allProviders);
      setReferrals(allReferrals.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedMember = useMemo(() => {
    if (!formData.memberId) return null;
    return getById('members', formData.memberId);
  }, [formData.memberId]);

  const memberPcp = useMemo(() => {
    if (!selectedMember || !selectedMember.pcpProviderId) return null;
    return getById('providers', selectedMember.pcpProviderId);
  }, [selectedMember]);

  useEffect(() => {
    if (memberPcp) {
      setFormData((prev) => ({ ...prev, fromProviderId: memberPcp.id }));
    } else {
      setFormData((prev) => ({ ...prev, fromProviderId: '' }));
    }
  }, [memberPcp]);

  const targetProviders = useMemo(() => {
    if (!formData.specialty) return [];
    return providers.filter(
      (p) => p.specialty === formData.specialty && p.networkStatus === 'In-Network'
    );
  }, [providers, formData.specialty]);

  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setFormError(null);
  }, []);

  const validateForm = useCallback(() => {
    const errors = {};
    if (!formData.memberId) errors.memberId = 'Member is required.';
    if (!formData.fromProviderId) errors.fromProviderId = 'Referring provider is required.';
    if (!formData.toProviderId) errors.toProviderId = 'Target provider is required.';
    if (!formData.reason.trim()) errors.reason = 'Reason for referral is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setFormError(null);

      if (!validateForm()) return;

      const validation = validateReferral(formData.memberId, formData.fromProviderId, formData.toProviderId);
      if (!validation.valid) {
        setFormError(validation.reason);
        return;
      }

      const toProvider = getById('providers', formData.toProviderId);
      const referralRecord = {
        memberId: formData.memberId,
        fromProviderId: formData.fromProviderId,
        toProviderId: formData.toProviderId,
        specialty: formData.specialty,
        reason: formData.reason.trim(),
        urgency: formData.urgency,
        status: 'pending',
        type: 'referral',
      };

      const result = create('referrals', referralRecord);
      if (!result.success) {
        setFormError(result.error || 'Failed to create referral.');
        return;
      }

      setReferrals((prev) => [result.data, ...prev]);
      setFormData({
        memberId: '',
        fromProviderId: '',
        specialty: 'Cardiology',
        toProviderId: '',
        reason: '',
        urgency: 'routine',
      });
      setFormErrors({});
      setToast(`Referral created for ${toProvider ? toProvider.name : 'specialist'}.`);
      announceToScreenReader('Referral created successfully.');
      setTimeout(() => setToast(null), 4000);
    },
    [formData, validateForm]
  );

  const handleApprove = useCallback(
    (referral) => {
      const result = update('referrals', referral.id, { status: 'approved' });
      if (!result.success) {
        setToast('Failed to approve referral.');
        setTimeout(() => setToast(null), 4000);
        return;
      }
      setReferrals((prev) =>
        prev.map((r) => (r.id === referral.id ? { ...r, status: 'approved' } : r))
      );
      setToast('Referral approved.');
      announceToScreenReader('Referral approved.');
      setTimeout(() => setToast(null), 4000);
    },
    []
  );

  const handleDeny = useCallback(
    (referral) => {
      const result = update('referrals', referral.id, { status: 'denied' });
      if (!result.success) {
        setToast('Failed to deny referral.');
        setTimeout(() => setToast(null), 4000);
        return;
      }
      setReferrals((prev) =>
        prev.map((r) => (r.id === referral.id ? { ...r, status: 'denied' } : r))
      );
      setToast('Referral denied.');
      announceToScreenReader('Referral denied.');
      setTimeout(() => setToast(null), 4000);
    },
    []
  );

  const getProviderName = useCallback(
    (providerId) => {
      const p = getById('providers', providerId);
      return p ? p.name : 'Unknown';
    },
    []
  );

  const getMemberDisplay = useCallback(
    (memberId) => {
      const m = getById('members', memberId);
      return m ? maskName(m.name, m.id) : 'Unknown';
    },
    []
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-card bg-surface h-12 animate-pulse ring-1 ring-border relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface-2 to-surface animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center">
        <svg className="w-12 h-12 mx-auto text-danger" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <p className="mt-4 text-text-muted">{error}</p>
        <button
          type="button"
          onClick={loadData}
          className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* New Referral Form */}
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <h2 className="font-display text-xl font-semibold text-text">New Referral</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {formError && (
            <div className="rounded-btn bg-danger/10 text-danger text-sm p-3 flex items-center gap-2" role="alert">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ref-member" className="block text-sm font-medium text-text mb-1.5">Member</label>
              <select
                id="ref-member"
                value={formData.memberId}
                onChange={(e) => handleFieldChange('memberId', e.target.value)}
                className={`w-full rounded-btn bg-white ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer ${formErrors.memberId ? 'ring-danger' : 'ring-border'}`}
                aria-invalid={!!formErrors.memberId}
                aria-describedby={formErrors.memberId ? 'ref-member-err' : undefined}
              >
                <option value="">-- Select member --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {maskName(m.name, m.id)}
                  </option>
                ))}
              </select>
              {formErrors.memberId && <p id="ref-member-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.memberId}</p>}
            </div>

            <div>
              <label htmlFor="ref-from" className="block text-sm font-medium text-text mb-1.5">Referring Provider (PCP)</label>
              <input
                id="ref-from"
                type="text"
                value={memberPcp ? memberPcp.name : 'No PCP assigned'}
                readOnly
                className="w-full rounded-btn bg-surface-2 ring-1 ring-border px-4 py-2.5 text-sm text-text-muted cursor-not-allowed"
                aria-label="Referring provider auto-populated from PCP assignment"
              />
              {formErrors.fromProviderId && <p className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.fromProviderId}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ref-specialty" className="block text-sm font-medium text-text mb-1.5">Specialist Type</label>
              <select
                id="ref-specialty"
                value={formData.specialty}
                onChange={(e) => {
                  handleFieldChange('specialty', e.target.value);
                  handleFieldChange('toProviderId', '');
                }}
                className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
              >
                {SPECIALTIES.filter((s) => s !== 'Primary Care').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ref-to" className="block text-sm font-medium text-text mb-1.5">Target Provider (In-Network)</label>
              <select
                id="ref-to"
                value={formData.toProviderId}
                onChange={(e) => handleFieldChange('toProviderId', e.target.value)}
                className={`w-full rounded-btn bg-white ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer ${formErrors.toProviderId ? 'ring-danger' : 'ring-border'}`}
                aria-invalid={!!formErrors.toProviderId}
                aria-describedby={formErrors.toProviderId ? 'ref-to-err' : undefined}
              >
                <option value="">-- Select provider --</option>
                {targetProviders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.providerId})
                  </option>
                ))}
              </select>
              {formErrors.toProviderId && <p id="ref-to-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.toProviderId}</p>}
              {targetProviders.length === 0 && formData.specialty && (
                <p className="mt-1 text-sm text-text-muted">No in-network {formData.specialty} providers available.</p>
              )}
            </div>

            <div>
              <label htmlFor="ref-urgency" className="block text-sm font-medium text-text mb-1.5">Urgency</label>
              <select
                id="ref-urgency"
                value={formData.urgency}
                onChange={(e) => handleFieldChange('urgency', e.target.value)}
                className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
              >
                {URGENCIES.map((u) => (
                  <option key={u} value={u}>{u.charAt(0).toUpperCase() + u.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ref-reason" className="block text-sm font-medium text-text mb-1.5">Reason for Referral</label>
            <textarea
              id="ref-reason"
              rows={3}
              value={formData.reason}
              onChange={(e) => handleFieldChange('reason', e.target.value)}
              className={`w-full rounded-btn bg-white ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none resize-y ${formErrors.reason ? 'ring-danger' : 'ring-border'}`}
              aria-invalid={!!formErrors.reason}
              aria-describedby={formErrors.reason ? 'ref-reason-err' : undefined}
              placeholder="Describe the clinical reason for this referral..."
            />
            {formErrors.reason && <p id="ref-reason-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.reason}</p>}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
            >
              Create Referral
            </button>
          </div>
        </form>
      </div>

      {/* Referral List */}
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <h2 className="font-display text-xl font-semibold text-text">Referrals</h2>
        {referrals.length === 0 ? (
          <div className="mt-6 text-center py-8">
            <svg className="w-12 h-12 mx-auto text-text-muted" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <p className="mt-4 text-text-muted">No referrals yet. Create one using the form above.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm" aria-label="Referrals table">
              <thead>
                <tr className="bg-white text-left">
                  <th className="px-4 py-3 font-medium text-text-muted">ID</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Member</th>
                  <th className="px-4 py-3 font-medium text-text-muted">From</th>
                  <th className="px-4 py-3 font-medium text-text-muted">To</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Specialty</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Status</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Date</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {referrals.map((ref) => (
                  <tr key={ref.id} className="bg-white hover:bg-surface transition-colors duration-150">
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{ref.id.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-text">{getMemberDisplay(ref.memberId)}</td>
                    <td className="px-4 py-3 text-text">{getProviderName(ref.fromProviderId)}</td>
                    <td className="px-4 py-3 text-text">{getProviderName(ref.toProviderId)}</td>
                    <td className="px-4 py-3 text-text">{ref.specialty}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[ref.status] || 'bg-surface-2 text-text-muted'}`}>
                        {STATUS_LABELS[ref.status] || ref.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-muted font-mono text-xs">
                      {new Date(ref.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {ref.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleApprove(ref)}
                            className="inline-flex items-center justify-center rounded-btn px-3 py-1.5 text-xs font-medium text-success hover:bg-accent-fg ring-1 ring-success/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 transition-colors cursor-pointer"
                            aria-label={`Approve referral ${ref.id.slice(0, 8)}`}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeny(ref)}
                            className="inline-flex items-center justify-center rounded-btn px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/10 ring-1 ring-danger/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 transition-colors cursor-pointer"
                            aria-label={`Deny referral ${ref.id.slice(0, 8)}`}
                          >
                            Deny
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 bg-text text-bg px-4 py-3 rounded-btn shadow-lg ring-1 ring-text/10 flex items-center gap-3 z-50"
          aria-live="polite"
        >
          <svg className="w-5 h-5 text-accent shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}
