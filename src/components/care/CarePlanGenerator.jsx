import React, { useState, useCallback } from 'react';
import { getAll, create, seedIfEmpty } from '../../services/LocalStorageRepository';
import { maskName } from '../../utils/PIIMaskingUtil';

const TEMPLATES = {
  diabetes: {
    label: 'Diabetes',
    goals: ['Maintain A1C < 7.0%', 'Complete annual foot exam', 'Achieve blood pressure < 140/90'],
    interventions: ['Monthly A1C monitoring', 'Quarterly endocrinology visit', 'Diabetes self-management education'],
    medications: ['Metformin 500mg BID', 'Insulin Glargine 10u daily'],
    hraScore: 72,
  },
  cardiovascular: {
    label: 'Cardiovascular',
    goals: ['Maintain LDL < 100 mg/dL', 'Blood pressure < 130/80', 'Complete cardiac rehab program'],
    interventions: ['Monthly lipid panel', 'Weekly BP monitoring', 'Cardiac rehab 3x/week'],
    medications: ['Atorvastatin 20mg daily', 'Lisinopril 10mg daily'],
    hraScore: 68,
  },
  copd: {
    label: 'COPD',
    goals: ['Reduce exacerbations to < 1/year', 'Maintain O2 saturation > 90%', 'Complete pulmonary rehab'],
    interventions: ['Smoking cessation counseling', 'Pulmonary rehab 2x/week', 'Seasonal vaccination reminders'],
    medications: ['Tiotropium 18mcg daily', 'Albuterol PRN'],
    hraScore: 65,
  },
  ckd: {
    label: 'CKD',
    goals: ['Maintain eGFR > 30 mL/min', 'Control blood pressure < 130/80', 'Avoid nephrotoxic medications'],
    interventions: ['Quarterly nephrology visit', 'Monthly eGFR monitoring', 'Dietary sodium restriction'],
    medications: ['Lisinopril 5mg daily', 'Furosemide 20mg daily'],
    hraScore: 60,
  },
  mental_health: {
    label: 'Mental Health',
    goals: ['PHQ-9 score < 10', 'Attend therapy sessions regularly', 'Medication adherence > 80%'],
    interventions: ['Weekly CBT sessions', 'Monthly psychiatry follow-up', 'Crisis hotline access'],
    medications: ['Sertraline 50mg daily', 'Trazodone 50mg PRN'],
    hraScore: 55,
  },
  general: {
    label: 'General',
    goals: ['Complete annual wellness visit', 'Update preventive screenings', 'Improve medication adherence'],
    interventions: ['Annual physical exam', 'Preventive screening reminders', 'Medication reconciliation'],
    medications: ['Multivitamin daily', 'Vitamin D 1000 IU daily'],
    hraScore: 80,
  },
};

const DEFAULT_MEMBERS = [
  { id: 'mem-1', name: 'Alice Johnson', memberId: 'M001' },
  { id: 'mem-2', name: 'Robert Chen', memberId: 'M002' },
  { id: 'mem-3', name: 'Maria Santos', memberId: 'M003' },
];

export function CarePlanGenerator() {
  const [members] = useState(() => {
    seedIfEmpty('members', DEFAULT_MEMBERS);
    return getAll('members');
  });
  const [selectedMember, setSelectedMember] = useState(members[0]?.id || '');
  const [templateKey, setTemplateKey] = useState('diabetes');
  const [plan, setPlan] = useState(null);
  const [toast, setToast] = useState(null);

  const handleGenerate = useCallback(() => {
    const template = TEMPLATES[templateKey];
    if (!template) return;

    const member = members.find((m) => m.id === selectedMember);
    setPlan({
      memberId: member?.memberId || '',
      memberName: member?.name || '',
      template: template.label,
      goals: template.goals,
      interventions: template.interventions,
      medications: template.medications,
      hraScore: template.hraScore,
      generatedAt: new Date().toISOString(),
    });
  }, [selectedMember, templateKey, members]);

  const handleSave = useCallback(() => {
    if (!plan) return;
    const result = create('carePrograms', {
      type: 'care_plan',
      ...plan,
    });
    if (result.success) {
      setToast('Care plan saved successfully.');
      setTimeout(() => setToast(null), 4000);
    }
  }, [plan]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="plan-member" className="text-sm font-medium text-text">
            Member
          </label>
          <select
            id="plan-member"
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
          <label htmlFor="plan-template" className="text-sm font-medium text-text">
            Template
          </label>
          <select
            id="plan-template"
            value={templateKey}
            onChange={(e) => setTemplateKey(e.target.value)}
            className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            {Object.entries(TEMPLATES).map(([key, t]) => (
              <option key={key} value={key}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          Generate Care Plan
        </button>
      </div>

      {plan && (
        <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-text">
                Care Plan — {plan.template}
              </h2>
              <p className="text-text-muted text-sm mt-1">
                {maskName(plan.memberName, plan.memberId)} &middot; Generated {new Date(plan.generatedAt).toLocaleDateString()}
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent-fg text-accent">
              HRA: {plan.hraScore}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-medium text-text text-sm mb-3">Goals</h3>
              <ul className="space-y-2">
                {plan.goals.map((g, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                    <svg className="w-4 h-4 text-accent mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                    </svg>
                    {g}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-text text-sm mb-3">Interventions</h3>
              <ul className="space-y-2">
                {plan.interventions.map((iv, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                    <svg className="w-4 h-4 text-accent mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    {iv}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-text text-sm mb-3">Medications</h3>
              <ul className="space-y-2">
                {plan.medications.map((med, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                    <svg className="w-4 h-4 text-accent mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    {med}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center justify-center rounded-btn bg-accent text-accent-fg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
          >
            Save Plan
          </button>
        </div>
      )}

      {!plan && (
        <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center text-text-muted">
          Select a member and template, then generate a care plan.
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 bg-text text-bg px-4 py-3 rounded-btn shadow-lg ring-1 ring-border flex items-center gap-3 z-50" aria-live="polite">
          <svg className="w-5 h-5 text-accent shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}
