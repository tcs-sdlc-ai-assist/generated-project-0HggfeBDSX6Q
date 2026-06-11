import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getAll, getById, update, create } from '../../services/LocalStorageRepository';
import { maskName } from '../../utils/PIIMaskingUtil';
import { isInNetwork, getOutOfNetworkMessage } from '../../services/NetworkRestrictionService';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

export default function PCPAssignment() {
  const [members, setMembers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedProviderId, setSelectedProviderId] = useState('');
  const [assignmentError, setAssignmentError] = useState(null);
  const [toast, setToast] = useState(null);
  const [assignments, setAssignments] = useState([]);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const allMembers = getAll('members');
      const allProviders = getAll('providers');
      setMembers(allMembers);
      setProviders(allProviders);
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
    if (!selectedMemberId) return null;
    return getById('members', selectedMemberId);
  }, [selectedMemberId]);

  const currentPcp = useMemo(() => {
    if (!selectedMember || !selectedMember.pcpProviderId) return null;
    return getById('providers', selectedMember.pcpProviderId);
  }, [selectedMember]);

  const pcpProviders = useMemo(() => {
    return providers.filter(
      (p) => p.specialty === 'Primary Care' && p.networkStatus === 'In-Network'
    );
  }, [providers]);

  useEffect(() => {
    if (selectedMemberId) {
      const allReferrals = getAll('referrals');
      const memberAssignments = allReferrals
        .filter((r) => r.memberId === selectedMemberId && r.type === 'pcp_assignment')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAssignments(memberAssignments);
    } else {
      setAssignments([]);
    }
  }, [selectedMemberId]);

  const handleAssignPcp = useCallback(() => {
    setAssignmentError(null);

    if (!selectedMemberId) {
      setAssignmentError('Please select a member.');
      return;
    }

    if (!selectedProviderId) {
      setAssignmentError('Please select a provider.');
      return;
    }

    if (!isInNetwork(selectedProviderId)) {
      const provider = getById('providers', selectedProviderId);
      setAssignmentError(getOutOfNetworkMessage(provider ? provider.name : 'Selected provider'));
      return;
    }

    const provider = getById('providers', selectedProviderId);
    if (!provider || provider.specialty !== 'Primary Care') {
      setAssignmentError('Only Primary Care providers can be assigned as PCP.');
      return;
    }

    const result = update('members', selectedMemberId, { pcpProviderId: selectedProviderId });
    if (!result.success) {
      setAssignmentError(result.error || 'Failed to assign PCP.');
      return;
    }

    const assignmentRecord = {
      memberId: selectedMemberId,
      fromProviderId: selectedProviderId,
      toProviderId: selectedProviderId,
      specialty: 'Primary Care',
      reason: 'PCP Assignment',
      urgency: 'routine',
      status: 'completed',
      type: 'pcp_assignment',
    };
    create('referrals', assignmentRecord);

    setMembers(getAll('members'));
    setSelectedProviderId('');
    setToast(`PCP assigned successfully: ${provider.name}`);
    announceToScreenReader(`PCP assigned: ${provider.name}`);
    setTimeout(() => setToast(null), 4000);
  }, [selectedMemberId, selectedProviderId]);

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-card bg-surface h-16 animate-pulse ring-1 ring-border relative overflow-hidden">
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
      {/* Member Selector */}
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <h2 className="font-display text-xl font-semibold text-text">Select Member</h2>
        <div className="mt-4">
          <label htmlFor="pcp-member" className="block text-sm font-medium text-text mb-1.5">Member</label>
          <select
            id="pcp-member"
            value={selectedMemberId}
            onChange={(e) => {
              setSelectedMemberId(e.target.value);
              setSelectedProviderId('');
              setAssignmentError(null);
            }}
            className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
          >
            <option value="">-- Select a member --</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {maskName(m.name, m.id)} ({m.id})
              </option>
            ))}
          </select>
        </div>

        {/* Member Info Card */}
        {selectedMember && (
          <div className="mt-6 rounded-card bg-white p-5 ring-1 ring-border">
            <h3 className="text-sm font-medium text-text-muted uppercase tracking-wide">Member Information</h3>
            <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-text-muted">Name:</span>
                <span className="ml-2 text-text font-medium">{maskName(selectedMember.name, selectedMember.id)}</span>
              </div>
              <div>
                <span className="text-text-muted">Member ID:</span>
                <span className="ml-2 text-text font-mono text-xs">{selectedMember.id}</span>
              </div>
              <div>
                <span className="text-text-muted">Current PCP:</span>
                <span className="ml-2 text-text font-medium">
                  {currentPcp ? currentPcp.name : (
                    <span className="text-warning">Not assigned</span>
                  )}
                </span>
              </div>
              <div>
                <span className="text-text-muted">Plan:</span>
                <span className="ml-2 text-text">{selectedMember.planType || 'CSNP-001'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Provider Selector & Assign */}
      {selectedMember && (
        <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
          <h2 className="font-display text-xl font-semibold text-text">Assign PCP</h2>
          <div className="mt-4">
            <label htmlFor="pcp-provider" className="block text-sm font-medium text-text mb-1.5">
              Primary Care Provider (In-Network Only)
            </label>
            <select
              id="pcp-provider"
              value={selectedProviderId}
              onChange={(e) => {
                setSelectedProviderId(e.target.value);
                setAssignmentError(null);
              }}
              className="w-full rounded-btn bg-white ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
            >
              <option value="">-- Select a provider --</option>
              {pcpProviders.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.providerId})
                </option>
              ))}
            </select>
            {pcpProviders.length === 0 && (
              <p className="mt-2 text-sm text-text-muted">No in-network Primary Care providers available. Add providers in the Provider Config tab.</p>
            )}
          </div>

          {assignmentError && (
            <div className="mt-4 rounded-btn bg-danger/10 text-danger text-sm p-3 flex items-center gap-2" role="alert">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              {assignmentError}
            </div>
          )}

          <button
            type="button"
            onClick={handleAssignPcp}
            disabled={!selectedProviderId}
            className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Assign PCP
          </button>
        </div>
      )}

      {/* Assignment History */}
      {selectedMember && (
        <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
          <h2 className="font-display text-xl font-semibold text-text">Assignment History</h2>
          {assignments.length === 0 ? (
            <p className="mt-4 text-text-muted text-sm">No PCP assignment history for this member.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm" aria-label="PCP assignment history">
                <thead>
                  <tr className="bg-white text-left">
                    <th className="px-4 py-3 font-medium text-text-muted">Date</th>
                    <th className="px-4 py-3 font-medium text-text-muted">Provider</th>
                    <th className="px-4 py-3 font-medium text-text-muted">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {assignments.map((a) => {
                    const prov = getById('providers', a.fromProviderId);
                    return (
                      <tr key={a.id} className="bg-white">
                        <td className="px-4 py-3 text-text-muted font-mono text-xs">
                          {new Date(a.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-text font-medium">
                          {prov ? prov.name : 'Unknown'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-accent-fg text-success">
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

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
