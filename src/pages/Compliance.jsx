import React from 'react';
import { EligibilityAudit } from '../components/compliance/EligibilityAudit';
import { AnnualReverification } from '../components/compliance/AnnualReverification';
import { AuditTrailHint } from '../components/compliance/AuditTrailHint';
import { CMSReporting } from '../components/compliance/CMSReporting';
import { WeeklyAudit } from '../components/compliance/WeeklyAudit';

export default function Compliance() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
      <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
        Compliance &amp; Reporting
      </h1>
      <p className="mt-4 text-lg text-text-muted leading-relaxed">
        CMS regulatory compliance, audit trails, and reporting.
      </p>

      <div className="mt-12 space-y-12">
        <EligibilityAudit />
        <AnnualReverification />
        <AuditTrailHint />
        <CMSReporting />
        <WeeklyAudit />
      </div>
    </div>
  );
}
