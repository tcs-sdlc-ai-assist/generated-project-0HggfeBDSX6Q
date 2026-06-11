import React, { useState, useCallback } from 'react';
import { CareManagementTrigger } from '../components/care/CareManagementTrigger';
import { CareProgramEnrollment } from '../components/care/CareProgramEnrollment';
import { CarePlanGenerator } from '../components/care/CarePlanGenerator';
import { CareTeamCollaboration } from '../components/care/CareTeamCollaboration';

const TABS = [
  { key: 'triggers', label: 'Triggers' },
  { key: 'enrollment', label: 'Program Enrollment' },
  { key: 'plans', label: 'Care Plans' },
  { key: 'team', label: 'Care Team' },
];

export default function CareManagement() {
  const [activeTab, setActiveTab] = useState('triggers');

  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
      <header className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Care Management
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Event-based triggers, auto-enrollment, care plans, and care team collaboration.
        </p>
      </header>

      <div className="flex border-b border-border" role="tablist" aria-label="Care management sections">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            aria-controls={`panel-${tab.key}`}
            id={`tab-${tab.key}`}
            onClick={() => handleTabChange(tab.key)}
            className={`px-5 py-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 cursor-pointer border-b-2 -mb-px ${
              activeTab === tab.key
                ? 'border-accent text-accent'
                : 'border-transparent text-text-muted hover:text-text hover:border-text-muted'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div>
        {activeTab === 'triggers' && (
          <div role="tabpanel" id="panel-triggers" aria-labelledby="tab-triggers" tabIndex={0}>
            <CareManagementTrigger />
          </div>
        )}
        {activeTab === 'enrollment' && (
          <div role="tabpanel" id="panel-enrollment" aria-labelledby="tab-enrollment" tabIndex={0}>
            <CareProgramEnrollment />
          </div>
        )}
        {activeTab === 'plans' && (
          <div role="tabpanel" id="panel-plans" aria-labelledby="tab-plans" tabIndex={0}>
            <CarePlanGenerator />
          </div>
        )}
        {activeTab === 'team' && (
          <div role="tabpanel" id="panel-team" aria-labelledby="tab-team" tabIndex={0}>
            <CareTeamCollaboration />
          </div>
        )}
      </div>
    </div>
  );
}
