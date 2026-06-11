import React from 'react';

const STATS = [
  { label: 'Total Members', value: '24,831', trend: '+12%' },
  { label: 'Active Providers', value: '1,247', trend: '+3%' },
  { label: 'Pending Referrals', value: '342', trend: '-8%' },
  { label: 'Active Care Programs', value: '1,892', trend: '+5%' },
  { label: 'Claims This Month', value: '8,421', trend: '+2%' },
  { label: 'Compliance Alerts', value: '17', trend: '-15%' },
];

export default function Dashboard() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-12">
      {/* Hero */}
      <header className="space-y-4">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          CSNP Provider Network &amp; Care Management
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Chronic Condition Special Needs Plan &mdash; Operations Dashboard
        </p>
      </header>

      {/* Bento grid of stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-card bg-surface p-6 ring-1 ring-border hover:shadow-lg hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 motion-reduce:transition-none motion-reduce:transform-none"
          >
            <p className="text-sm font-medium text-text-muted">{stat.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-text tabular-nums">
              {stat.value}
            </p>
            <p
              className={`mt-1 text-sm font-medium ${
                stat.trend.startsWith('+')
                  ? 'text-success'
                  : 'text-danger'
              }`}
            >
              {stat.trend} from last month
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
