import React, { useState, useCallback } from 'react';
import { getAll } from '../services/LocalStorageRepository';
import { ClaimsProcessor } from '../components/claims/ClaimsProcessor';
import { AdjudicationRules } from '../components/claims/AdjudicationRules';
import { PricingConfig } from '../components/claims/PricingConfig';
import { AuthorizationLogic } from '../components/claims/AuthorizationLogic';
import { PlanSelection } from '../components/claims/PlanSelection';
import { ClaimsIntegrationHint } from '../components/claims/ClaimsIntegrationHint';
import { maskSSN, maskName } from '../utils/PIIMaskingUtil';

const TABS = [
  { key: 'processor', label: 'Claims Processor' },
  { key: 'adjudication', label: 'Adjudication Rules' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'authorization', label: 'Authorization' },
  { key: 'plan', label: 'Plan Selection' },
  { key: 'integrations', label: 'Integrations' },
];

function ClaimsHistoryTable() {
  const [claims, setClaims] = useState(() => {
    try {
      return getAll('claims');
    } catch {
      return [];
    }
  });

  if (claims.length === 0) {
    return (
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <h3 className="font-display text-xl font-semibold text-text">Claims History</h3>
        <div className="text-center py-12">
          <svg className="w-12 h-12 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-text-muted">No claims submitted yet. Use the Claims Processor tab to submit a claim.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
      <h3 className="font-display text-xl font-semibold text-text mb-6">Claims History</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-3 font-medium text-text-muted">Claim ID</th>
              <th className="text-left py-3 px-3 font-medium text-text-muted">Member</th>
              <th className="text-left py-3 px-3 font-medium text-text-muted">Service Date</th>
              <th className="text-left py-3 px-3 font-medium text-text-muted">Provider</th>
              <th className="text-left py-3 px-3 font-medium text-text-muted">Procedure</th>
              <th className="text-right py-3 px-3 font-medium text-text-muted">Amount</th>
              <th className="text-left py-3 px-3 font-medium text-text-muted">Status</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((claim) => (
              <tr key={claim.id} className="border-b border-border last:border-0 hover:bg-bg transition-colors">
                <td className="py-3 px-3 font-mono text-xs text-text">{claim.claimId || claim.id}</td>
                <td className="py-3 px-3 text-text-muted">{maskSSN(claim.memberId)}</td>
                <td className="py-3 px-3 text-text-muted">{claim.serviceDate || '—'}</td>
                <td className="py-3 px-3 text-text-muted">{claim.provider || '—'}</td>
                <td className="py-3 px-3 text-text-muted">{claim.procedureCode || '—'}</td>
                <td className="py-3 px-3 text-right font-mono text-text">${claim.amount || claim.chargeAmount || '—'}</td>
                <td className="py-3 px-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    claim.status === 'paid' ? 'bg-accent-fg text-success' :
                    claim.status === 'denied' ? 'bg-red-50 text-danger' :
                    'bg-amber-50 text-warning'
                  }`}>
                    {claim.status ? claim.status.charAt(0).toUpperCase() + claim.status.slice(1) : 'Unknown'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Claims() {
  const [activeTab, setActiveTab] = useState('processor');

  const renderTabContent = useCallback(() => {
    switch (activeTab) {
      case 'processor':
        return <ClaimsProcessor />;
      case 'adjudication':
        return <AdjudicationRules />;
      case 'pricing':
        return <PricingConfig />;
      case 'authorization':
        return <AuthorizationLogic />;
      case 'plan':
        return <PlanSelection />;
      case 'integrations':
        return <ClaimsIntegrationHint />;
      default:
        return <ClaimsProcessor />;
    }
  }, [activeTab]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
      <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
        Claims &amp; Billing Processing
      </h1>
      <p className="mt-4 text-lg text-text-muted leading-relaxed">
        Initiate claims, configure adjudication rules, pricing, and authorizations.
      </p>

      <nav className="mt-8 flex flex-wrap gap-1 border-b border-border pb-0" aria-label="Claims tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-btn transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 ${
              activeTab === tab.key
                ? 'text-accent border-b-2 border-accent bg-accent-fg/50'
                : 'text-text-muted hover:text-text hover:bg-surface'
            }`}
            aria-current={activeTab === tab.key ? 'page' : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        {renderTabContent()}
      </div>

      <div className="mt-12">
        <ClaimsHistoryTable />
      </div>
    </div>
  );
}
