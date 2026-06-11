import React, { useState, useCallback } from 'react';
import { announceToScreenReader } from '../../utils/AccessibilityHelper';

const REPORTS = [
  {
    key: 'enrollment-extract',
    title: 'Enrollment Extract',
    description: 'Monthly enrollment data extract for CMS submission. Includes new enrollments, disenrollments, and plan changes.',
  },
  {
    key: 'compliance-data',
    title: 'Compliance Data',
    description: 'Quarterly compliance data report covering eligibility audits, re-verifications, and regulatory adherence metrics.',
  },
  {
    key: 'member-roster',
    title: 'Member Roster',
    description: 'Complete member roster with masked PII, enrollment dates, plan assignments, and chronic condition flags.',
  },
  {
    key: 'provider-roster',
    title: 'Provider Roster',
    description: 'Network provider roster with specialties, locations, panel status, and credentialing dates.',
  },
];

function generateMockReport(reportKey) {
  const rows = [];
  const count = 5 + Math.floor(Math.random() * 10);

  switch (reportKey) {
    case 'enrollment-extract':
      rows.push(['Member ID', 'Enrollment Date', 'Plan', 'Status', 'Effective Date']);
      for (let i = 0; i < count; i++) {
        rows.push([
          `M${10000 + i}`,
          `2024-0${1 + Math.floor(Math.random() * 6)}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`,
          ['CSNP Standard', 'CSNP Enhanced', 'CSNP Basic'][Math.floor(Math.random() * 3)],
          ['Active', 'Pending', 'Disenrolled'][Math.floor(Math.random() * 3)],
          `2024-0${1 + Math.floor(Math.random() * 6)}-01`,
        ]);
      }
      break;
    case 'compliance-data':
      rows.push(['Metric', 'Q1', 'Q2', 'Target', 'Status']);
      for (let i = 0; i < count; i++) {
        rows.push([
          ['Eligibility Audit', 'Re-verification', 'Claims Accuracy', 'Network Adequacy', 'Care Triggers'][i % 5],
          `${85 + Math.floor(Math.random() * 15)}%`,
          `${88 + Math.floor(Math.random() * 12)}%`,
          '90%',
          Math.random() > 0.3 ? 'Met' : 'Below',
        ]);
      }
      break;
    case 'member-roster':
      rows.push(['Member ID', 'Plan', 'Effective Date', 'Conditions', 'PCP']);
      for (let i = 0; i < count; i++) {
        rows.push([
          `****${1000 + i}`,
          ['CSNP Standard', 'CSNP Enhanced', 'CSNP Basic'][Math.floor(Math.random() * 3)],
          `2024-0${1 + Math.floor(Math.random() * 6)}-01`,
          ['DM2, HTN', 'Asthma', 'CKD, CAD', 'DM2', 'HTN, HLD'][i % 5],
          `Dr. Provider ${i + 1}`,
        ]);
      }
      break;
    case 'provider-roster':
      rows.push(['Provider Name', 'Specialty', 'NPI', 'Panel Status', 'Credentialed']);
      for (let i = 0; i < count; i++) {
        rows.push([
          `Provider ${i + 1}`,
          ['Cardiology', 'Endocrinology', 'Primary Care', 'Nephrology', 'Pulmonology'][i % 5],
          `${1000000000 + i * 11111}`,
          ['Open', 'Limited', 'Closed'][Math.floor(Math.random() * 3)],
          `2023-0${1 + Math.floor(Math.random() * 12)}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`,
        ]);
      }
      break;
    default:
      rows.push(['Column 1', 'Column 2']);
      rows.push(['Data 1', 'Data 2']);
  }

  return rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
}

export function CMSReporting() {
  const [generated, setGenerated] = useState({});
  const [generating, setGenerating] = useState({});

  const handleGenerate = useCallback(async (reportKey) => {
    setGenerating((prev) => ({ ...prev, [reportKey]: true }));

    await new Promise((r) => setTimeout(r, 600));

    const csv = generateMockReport(reportKey);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportKey}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    const timestamp = new Date().toISOString();
    setGenerated((prev) => ({ ...prev, [reportKey]: timestamp }));
    setGenerating((prev) => ({ ...prev, [reportKey]: false }));
    announceToScreenReader(`${reportKey} report generated and downloaded.`);
  }, []);

  return (
    <section className="rounded-card bg-surface p-6 md:p-8 ring-1 ring-border space-y-6">
      <div>
        <h3 className="font-display text-xl font-semibold text-text">CMS Reporting</h3>
        <p className="text-sm text-text-muted mt-1">
          Generate mock CMS compliance reports for demonstration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REPORTS.map((report) => (
          <div
            key={report.key}
            className="rounded-card bg-bg p-5 ring-1 ring-border hover:shadow-md transition-shadow duration-200"
          >
            <h4 className="text-base font-semibold text-text">{report.title}</h4>
            <p className="text-sm text-text-muted mt-1">{report.description}</p>

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleGenerate(report.key)}
                disabled={generating[report.key]}
                className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-4 py-2 text-sm font-medium hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating[report.key] ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating...
                  </>
                ) : (
                  'Generate'
                )}
              </button>

              {generated[report.key] && (
                <span className="text-xs text-text-muted">
                  Last: {new Date(generated[report.key]).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
