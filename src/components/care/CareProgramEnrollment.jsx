import React, { useState, useEffect, useCallback } from 'react';
import { getAll, create, seedIfEmpty } from '../../services/LocalStorageRepository';
import { maskName } from '../../utils/PIIMaskingUtil';

const PROGRAMS = [
  { key: 'diabetes', label: 'Diabetes Management', desc: 'Comprehensive diabetes care including A1C monitoring, foot exams, and nutrition counseling.' },
  { key: 'cardiovascular', label: 'Cardiovascular Care', desc: 'Heart health program with blood pressure monitoring, lipid management, and cardiac rehab.' },
  { key: 'copd', label: 'COPD Management', desc: 'Pulmonary rehabilitation, oxygen therapy management, and exacerbation prevention.' },
  { key: 'ckd', label: 'CKD Care', desc: 'Chronic kidney disease management with eGFR monitoring and nephrology coordination.' },
  { key: 'mental_health', label: 'Mental Health', desc: 'Behavioral health integration with therapy, medication management, and crisis planning.' },
  { key: 'complex_care', label: 'Complex Care', desc: 'Multi-condition care coordination for members with 3+ chronic conditions.' },
];

const CARE_MANAGERS = ['CM Smith', 'CM Johnson', 'CM Williams', 'CM Brown'];

const DEFAULT_MEMBERS = [
  { id: 'mem-1', name: 'Alice Johnson', memberId: 'M001' },
  { id: 'mem-2', name: 'Robert Chen', memberId: 'M002' },
  { id: 'mem-3', name: 'Maria Santos', memberId: 'M003' },
];

export function CareProgramEnrollment() {
  const [members] = useState(() => {
    seedIfEmpty('members', DEFAULT_MEMBERS);
    return getAll('members');
  });
  const [selectedMember, setSelectedMember] = useState(members[0]?.id || '');
  const [enrollments, setEnrollments] = useState([]);
  const [careManager, setCareManager] = useState(CARE_MANAGERS[0]);
  const [toast, setToast] = useState(null);

  const loadEnrollments = useCallback(() => {
    setEnrollments(getAll('carePrograms').filter((p) => p.type === 'enrollment'));
  }, []);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleEnroll = useCallback(
    (programKey) => {
      const member = members.find((m) => m.id === selectedMember);
      if (!member) return;

      const program = PROGRAMS.find((p) => p.key === programKey);
      const result = create('carePrograms', {
        type: 'enrollment',
        memberId: member.memberId,
        memberName: member.name,
        program: program.label,
        programKey,
        status: 'Enrolled',
        careManager,
        startDate: new Date().toISOString().split('T')[0],
      });

      if (result.success) {
        loadEnrollments();
        setToast(`${member.name} enrolled in ${program.label}.`);
        setTimeout(() => setToast(null), 4000);
      }
    },
    [selectedMember, members, careManager, loadEnrollments]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="enroll-member" className="text-sm font-medium text-text">
            Member
          </label>
          <select
            id="enroll-member"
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
        <div className="flex items-center gap-2">
          <label htmlFor="care-manager" className="text-sm font-medium text-text">
            Care Manager
          </label>
          <select
            id="care-manager"
            value={careManager}
            onChange={(e) => setCareManager(e.target.value)}
            className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            {CARE_MANAGERS.map((cm) => (
              <option key={cm} value={cm}>
                {cm}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROGRAMS.map((program) => (
          <div key={program.key} className="rounded-card bg-surface p-6 ring-1 ring-border hover:shadow-lg hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 motion-reduce:transition-none motion-reduce:transform-none">
            <h3 className="font-medium text-text">{program.label}</h3>
            <p className="text-text-muted text-sm mt-2">{program.desc}</p>
            <button
              type="button"
              onClick={() => handleEnroll(program.key)}
              className="mt-4 w-full inline-flex items-center justify-center rounded-btn bg-accent text-accent-fg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
            >
              Enroll
            </button>
          </div>
        ))}
      </div>

      <section>
        <h2 className="font-display text-2xl font-semibold text-text mb-4">Enrollment List</h2>
        {enrollments.length === 0 ? (
          <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center text-text-muted">
            No enrollments yet.
          </div>
        ) : (
          <div className="rounded-card bg-surface ring-1 ring-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-text-muted">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Member</th>
                  <th className="text-left px-4 py-3 font-medium">Program</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-left px-4 py-3 font-medium">Start Date</th>
                  <th className="text-left px-4 py-3 font-medium">Care Manager</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {enrollments.map((e) => (
                  <tr key={e.id} className="hover:bg-bg transition-colors">
                    <td className="px-4 py-3 text-text">{maskName(e.memberName, e.memberId)}</td>
                    <td className="px-4 py-3 text-text">{e.program}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-accent-fg text-accent">
                        {e.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-muted">{e.startDate}</td>
                    <td className="px-4 py-3 text-text">{e.careManager}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-text text-bg px-4 py-3 rounded-btn shadow-lg ring-1 ring-border flex items-center gap-3 animate-toast-in z-50" aria-live="polite">
          <svg className="w-5 h-5 text-accent shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}
