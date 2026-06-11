import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create, seedIfEmpty } from '../../services/LocalStorageRepository';
import { triggerCareManagement, receiveADTMessage } from '../../services/MockApi';
import { maskName } from '../../utils/PIIMaskingUtil';

const TRIGGER_TYPES = [
  { key: 'hospital_admission', label: 'Hospital Admission (ADT)', icon: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm4-4H7v-2h9v2zm0-4H7V7h9v2z', desc: 'Simulate an HL7 ADT hospital admission message for a member.' },
  { key: 'care_gap', label: 'Care Gap Identified', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z', desc: 'Trigger care management for an identified care gap (e.g., missed screening).' },
  { key: 'high_risk', label: 'High Risk Score', icon: 'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z', desc: 'Member flagged with elevated risk score — trigger proactive outreach.' },
  { key: 'post_discharge', label: 'Post-Discharge Follow-up', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z', desc: 'Schedule post-discharge follow-up within 7 days of hospital discharge.' },
  { key: 'annual_assessment', label: 'Annual Assessment Due', icon: 'M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7v-5z', desc: 'Annual health risk assessment is due — trigger care manager review.' },
];

const DEFAULT_MEMBERS = [
  { id: 'mem-1', name: 'Alice Johnson', memberId: 'M001' },
  { id: 'mem-2', name: 'Robert Chen', memberId: 'M002' },
  { id: 'mem-3', name: 'Maria Santos', memberId: 'M003' },
];

function isDuplicate(history, memberId, triggerType) {
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return history.some(
    (h) =>
      h.memberId === memberId &&
      h.triggerType === triggerType &&
      new Date(h.createdAt).getTime() > thirtyDaysAgo
  );
}

export function CareManagementTrigger() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [history, setHistory] = useState([]);
  const [members] = useState(() => {
    seedIfEmpty('members', DEFAULT_MEMBERS);
    return getAll('members');
  });
  const [selectedMember, setSelectedMember] = useState(members[0]?.id || '');

  const loadHistory = useCallback(() => {
    setHistory(getAll('carePrograms'));
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleTrigger = useCallback(
    async (triggerType) => {
      const member = members.find((m) => m.id === selectedMember);
      if (!member) return;

      if (isDuplicate(history, member.memberId, triggerType)) {
        setResults((prev) => ({ ...prev, [triggerType]: { success: false, message: 'Already triggered within 30 days.' } }));
        return;
      }

      setLoading((prev) => ({ ...prev, [triggerType]: true }));
      setResults((prev) => ({ ...prev, [triggerType]: null }));

      try {
        let response;
        if (triggerType === 'hospital_admission') {
          response = await receiveADTMessage({ patientId: member.memberId, eventType: 'A01' });
        } else {
          response = await triggerCareManagement(member.memberId, triggerType);
        }

        setResults((prev) => ({ ...prev, [triggerType]: response }));

        if (response.success) {
          create('carePrograms', {
            memberId: member.memberId,
            memberName: member.name,
            triggerType,
            programName: response.data?.programName || triggerType,
            status: 'triggered',
            createdAt: new Date().toISOString(),
          });
          loadHistory();
        }
      } catch {
        setResults((prev) => ({ ...prev, [triggerType]: { success: false, message: 'Unexpected error occurred.' } }));
      } finally {
        setLoading((prev) => ({ ...prev, [triggerType]: false }));
      }
    },
    [selectedMember, members, history, loadHistory]
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <label htmlFor="trigger-member" className="text-sm font-medium text-text">
          Member
        </label>
        <select
          id="trigger-member"
          value={selectedMember}
          onChange={(e) => setSelectedMember(e.target.value)}
          className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {maskName(m.name, m.memberId)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TRIGGER_TYPES.map((trigger) => (
          <div key={trigger.key} className="rounded-card bg-surface p-6 ring-1 ring-border hover:shadow-lg hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 motion-reduce:transition-none motion-reduce:transform-none">
            <div className="flex items-start gap-3">
              <svg className="w-8 h-8 text-accent shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d={trigger.icon} />
              </svg>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-text text-sm">{trigger.label}</h3>
                <p className="text-text-muted text-sm mt-1">{trigger.desc}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={loading[trigger.key]}
              onClick={() => handleTrigger(trigger.key)}
              className="mt-4 w-full inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading[trigger.key] ? 'Triggering...' : 'Trigger'}
            </button>
            {results[trigger.key] && (
              <p className={`mt-2 text-sm ${results[trigger.key].success ? 'text-success' : 'text-danger'}`} role="alert">
                {results[trigger.key].message}
              </p>
            )}
          </div>
        ))}
      </div>

      <section>
        <h2 className="font-display text-2xl font-semibold text-text mb-4">Trigger History</h2>
        {history.length === 0 ? (
          <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center text-text-muted">
            No triggers recorded yet.
          </div>
        ) : (
          <div className="rounded-card bg-surface ring-1 ring-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-text-muted">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Member</th>
                  <th className="text-left px-4 py-3 font-medium">Trigger</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-left px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {history.slice(-20).reverse().map((h) => (
                  <tr key={h.id} className="hover:bg-bg transition-colors">
                    <td className="px-4 py-3 text-text">{maskName(h.memberName, h.memberId)}</td>
                    <td className="px-4 py-3 text-text">{h.triggerType?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-accent-fg text-accent">
                        {h.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-muted">{new Date(h.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
