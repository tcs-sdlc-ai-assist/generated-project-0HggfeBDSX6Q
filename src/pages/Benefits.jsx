import React, { useState, useEffect, useCallback } from 'react';
import { getAll, seedIfEmpty } from '../services/LocalStorageRepository';
import BenefitConfig from '../components/benefits/BenefitConfig';
import CopayDeductibleConfig from '../components/benefits/CopayDeductibleConfig';
import CoverageRules from '../components/benefits/CoverageRules';
import MedicareParts from '../components/benefits/MedicareParts';
import AdditionalBenefits from '../components/benefits/AdditionalBenefits';

const TABS = [
  { key: 'packages', label: 'Benefit Packages' },
  { key: 'copay', label: 'Copay/Deductible' },
  { key: 'rules', label: 'Coverage Rules' },
  { key: 'medicare', label: 'Medicare Parts' },
  { key: 'additional', label: 'Additional Benefits' },
];

const DEFAULT_BENEFITS_CONFIG = {
  id: 'benefits-config',
  benefitPackages: {
    diabetes: {
      primaryCareVisits: 4,
      specialistVisits: 6,
      hospitalDays: 3,
      prescriptionDrugCoverage: true,
      labTests: 4,
      dmeCoverage: true,
    },
    cardiovascular: {
      primaryCareVisits: 4,
      specialistVisits: 4,
      hospitalDays: 5,
      prescriptionDrugCoverage: true,
      labTests: 4,
      dmeCoverage: false,
    },
    copd: {
      primaryCareVisits: 6,
      specialistVisits: 4,
      hospitalDays: 7,
      prescriptionDrugCoverage: true,
      labTests: 6,
      dmeCoverage: true,
    },
    ckd: {
      primaryCareVisits: 6,
      specialistVisits: 6,
      hospitalDays: 4,
      prescriptionDrugCoverage: true,
      labTests: 8,
      dmeCoverage: false,
    },
    mentalHealth: {
      primaryCareVisits: 4,
      specialistVisits: 12,
      hospitalDays: 5,
      prescriptionDrugCoverage: true,
      labTests: 2,
      dmeCoverage: false,
    },
    neurological: {
      primaryCareVisits: 4,
      specialistVisits: 8,
      hospitalDays: 4,
      prescriptionDrugCoverage: true,
      labTests: 4,
      dmeCoverage: true,
    },
  },
  copayDeductible: [
    { service: 'PCP Visit', copay: 0, deductibleApplies: false, coinsurance: 0 },
    { service: 'Specialist Visit', copay: 35, deductibleApplies: false, coinsurance: 0 },
    { service: 'ER Visit', copay: 90, deductibleApplies: false, coinsurance: 0 },
    { service: 'Urgent Care', copay: 45, deductibleApplies: false, coinsurance: 0 },
    { service: 'Inpatient Hospital', copay: 325, deductibleApplies: true, coinsurance: 20 },
    { service: 'Outpatient Surgery', copay: 250, deductibleApplies: true, coinsurance: 20 },
    { service: 'Lab Tests', copay: 10, deductibleApplies: false, coinsurance: 0 },
    { service: 'DME', copay: 0, deductibleApplies: true, coinsurance: 20 },
    { service: 'Prescription Generic', copay: 5, deductibleApplies: false, coinsurance: 0 },
    { service: 'Prescription Brand', copay: 45, deductibleApplies: true, coinsurance: 25 },
    { service: 'Prescription Specialty', copay: 100, deductibleApplies: true, coinsurance: 33 },
  ],
  coverageRules: [
    { key: 'priorAuthSpecialist', label: 'Prior authorization required for specialist visits', description: 'Members must obtain prior authorization before seeing a specialist.', enabled: true },
    { key: 'referralRequired', label: 'Referral required for specialist visits', description: 'A PCP referral is required before scheduling a specialist appointment.', enabled: true },
    { key: 'stepTherapy', label: 'Step therapy required for prescriptions', description: 'Members must try preferred (generic) medications before brand-name alternatives.', enabled: true },
    { key: 'quantityLimits', label: 'Quantity limits on prescriptions', description: 'Maximum quantity limits apply per prescription fill (e.g., 30-day supply).', enabled: true },
    { key: 'networkRestrictions', label: 'Network restrictions apply', description: 'Coverage is limited to in-network providers except in emergencies.', enabled: true },
    { key: 'outOfNetwork', label: 'Out-of-network coverage', description: 'Coverage level for out-of-network services.', enabled: false, value: 'none' },
  ],
  medicareParts: {
    partA: { deductible: 1632, coinsurance: 0, lifetimeReserveDays: 60 },
    partB: { monthlyPremium: 174.70, annualDeductible: 240, coinsurance: 20 },
    partD: { monthlyPremium: 32.74, annualDeductible: 545, coverageGapThreshold: 5030, catastrophicThreshold: 8000 },
  },
  additionalBenefits: [
    { key: 'specializedProvider', label: 'Specialized Provider Access', description: 'Direct access to condition-specific specialists without referral.', enabled: true, limits: '' },
    { key: 'diseaseManagement', label: 'Disease Management Programs', description: 'Structured programs for chronic condition self-management.', enabled: true, limits: '' },
    { key: 'transportation', label: 'Transportation Services', description: 'Non-emergency medical transportation to covered appointments.', enabled: true, limits: '24 trips per year' },
    { key: 'telehealth', label: 'Telehealth Services', description: 'Virtual visits with primary care and specialists.', enabled: true, limits: '' },
    { key: 'mealDelivery', label: 'Meal Delivery (Post-Discharge)', description: 'Home-delivered meals following inpatient discharge.', enabled: false, limits: '14 meals per discharge' },
    { key: 'fitness', label: 'Fitness Program', description: 'Gym membership or fitness program (e.g., SilverSneakers).', enabled: true, limits: '' },
    { key: 'otc', label: 'OTC Allowance', description: 'Over-the-counter health product allowance.', enabled: true, limits: '$75 per quarter' },
    { key: 'dental', label: 'Dental Coverage', description: 'Preventive and basic dental services.', enabled: true, limits: '$1,500 annual maximum' },
    { key: 'vision', label: 'Vision Coverage', description: 'Annual eye exam and eyewear allowance.', enabled: true, limits: '$200 per year' },
    { key: 'hearing', label: 'Hearing Coverage', description: 'Hearing exams and hearing aid allowance.', enabled: true, limits: '$1,000 per 3 years' },
  ],
};

export default function Benefits() {
  const [activeTab, setActiveTab] = useState('packages');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [configLoaded, setConfigLoaded] = useState(false);

  useEffect(() => {
    try {
      const existing = getAll('benefits');
      if (existing.length === 0) {
        const result = seedIfEmpty('benefits', [DEFAULT_BENEFITS_CONFIG]);
        if (!result.success) {
          setError(result.error || 'Failed to seed benefits configuration.');
        }
      }
      setConfigLoaded(true);
    } catch (err) {
      setError('Failed to load benefits configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-8">
        <div className="space-y-4">
          <div className="h-10 w-96 bg-surface rounded-card animate-pulse" />
          <div className="h-6 w-64 bg-surface rounded-card animate-pulse" />
        </div>
        <div className="h-96 bg-surface rounded-card ring-1 ring-border animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center">
          <svg className="mx-auto w-12 h-12 text-danger" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <h2 className="mt-4 font-display text-2xl font-semibold text-text">Configuration Error</h2>
          <p className="mt-2 text-text-muted">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!configLoaded) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center">
          <p className="text-text-muted">No benefits configuration found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-10">
      <header className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
          Benefits &amp; Coverage Configuration
        </h1>
        <p className="text-lg text-text-muted leading-relaxed max-w-prose">
          Configure condition-specific benefit packages, copays, deductibles, and Medicare parts.
        </p>
      </header>

      <nav aria-label="Benefits configuration sections" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabChange(tab.key)}
            className={`inline-flex items-center justify-center rounded-btn px-5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 cursor-pointer ${
              activeTab === tab.key
                ? 'bg-text text-bg'
                : 'bg-surface text-text-muted ring-1 ring-border hover:text-text hover:bg-surface-2'
            }`}
            aria-current={activeTab === tab.key ? 'page' : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <section aria-label={TABS.find((t) => t.key === activeTab)?.label}>
        {activeTab === 'packages' && <BenefitConfig />}
        {activeTab === 'copay' && <CopayDeductibleConfig />}
        {activeTab === 'rules' && <CoverageRules />}
        {activeTab === 'medicare' && <MedicareParts />}
        {activeTab === 'additional' && <AdditionalBenefits />}
      </section>
    </div>
  );
}
