import React from 'react';

const INTEGRATIONS = [
  {
    key: 'nasco',
    name: 'NASCO',
    description: 'Claims Processing',
    status: 'connected',
    lastActivity: '2 min ago',
  },
  {
    key: 'facets',
    name: 'Facets',
    description: 'Billing & Enrollment',
    status: 'connected',
    lastActivity: '5 min ago',
  },
  {
    key: 'fhir',
    name: 'FHIR',
    description: 'Clinical Data Exchange',
    status: 'processing',
    lastActivity: 'Just now',
  },
  {
    key: 'priorauth',
    name: 'Prior Auth',
    description: 'Authorization Gateway',
    status: 'connected',
    lastActivity: '12 min ago',
  },
];

function StatusBadge({ status }) {
  const config = {
    connected: { bg: 'bg-accent-fg', text: 'text-success', dot: 'bg-success', label: 'Connected' },
    processing: { bg: 'bg-amber-50', text: 'text-warning', dot: 'bg-warning', label: 'Processing' },
    error: { bg: 'bg-red-50', text: 'text-danger', dot: 'bg-danger', label: 'Error' },
  };
  const c = config[status] || config.connected;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`inline-block w-1.5 h-1.5 rounded-full ${c.dot}`} aria-hidden="true" />
      {c.label}
    </span>
  );
}

export function ClaimsIntegrationHint() {
  return (
    <div className="space-y-6">
      <div className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border">
        <h3 className="font-display text-xl font-semibold text-text">Integration Status</h3>
        <p className="text-sm text-text-muted mt-1">
          Simulated integration status for claims processing systems.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {INTEGRATIONS.map((integration) => (
            <div
              key={integration.key}
              className="rounded-card bg-bg p-5 ring-1 ring-border hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-base font-semibold text-text">{integration.name}</h4>
                  <p className="text-sm text-text-muted mt-0.5">{integration.description}</p>
                </div>
                <StatusBadge status={integration.status} />
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-text-muted">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Last activity: {integration.lastActivity}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-card bg-amber-50 p-4 ring-1 ring-amber-200">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-warning shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-text">
              All integrations are simulated for demonstration purposes. No real external systems are connected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
