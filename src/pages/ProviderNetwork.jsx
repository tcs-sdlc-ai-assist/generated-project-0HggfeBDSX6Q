import React, { useState, useCallback } from 'react';
import ProviderNetworkConfig from '../components/provider/ProviderNetworkConfig';
import PCPAssignment from '../components/provider/PCPAssignment';
import ReferralManager from '../components/provider/ReferralManager';

const TABS = [
  { key: 'config', label: 'Provider Config' },
  { key: 'pcp', label: 'PCP Assignment' },
  { key: 'referral', label: 'Referral Manager' },
];

export default function ProviderNetwork() {
  const [activeTab, setActiveTab] = useState('config');

  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
      <header className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Provider Network Management
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Configure provider network, assign PCPs, manage referrals, and enforce network restrictions.
        </p>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-border" role="tablist" aria-label="Provider network sections">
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

      {/* Tab panels */}
      <div>
        {activeTab === 'config' && (
          <div role="tabpanel" id="panel-config" aria-labelledby="tab-config" tabIndex={0}>
            <ProviderNetworkConfig />
          </div>
        )}
        {activeTab === 'pcp' && (
          <div role="tabpanel" id="panel-pcp" aria-labelledby="tab-pcp" tabIndex={0}>
            <PCPAssignment />
          </div>
        )}
        {activeTab === 'referral' && (
          <div role="tabpanel" id="panel-referral" aria-labelledby="tab-referral" tabIndex={0}>
            <ReferralManager />
          </div>
        )}
      </div>
    </div>
  );
}
