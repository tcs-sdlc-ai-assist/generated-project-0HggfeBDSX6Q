/**
 * Eligibility Exchange Mock — simulated eligibility and clinical data exchange.
 *
 * All functions are async and return mock data with simulated delays.
 */

import { checkEligibilityExchange } from './MockApi';

const REFERENCE_DATE = '2024-06-11';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms || 300 + Math.random() * 500));
}

/**
 * Exchange eligibility data for a member-provider pair.
 * @param {string} memberId
 * @param {string} providerId
 * @returns {Promise<object>}
 */
export async function exchangeEligibility(memberId, providerId) {
  await delay();

  const result = await checkEligibilityExchange(memberId, providerId);

  if (!result.success) {
    return {
      eligible: false,
      planType: null,
      effectiveDate: null,
      pcpAssigned: false,
      conditions: [],
      error: result.message,
    };
  }

  return {
    eligible: result.data.eligible,
    planType: 'CSNP Chronic Condition SNP',
    effectiveDate: result.data.effectiveDate || REFERENCE_DATE,
    pcpAssigned: result.data.eligible,
    conditions: [
      { code: 'E11.9', name: 'Type 2 Diabetes Mellitus', onsetDate: '2022-03-15' },
      { code: 'I10', name: 'Essential Hypertension', onsetDate: '2021-08-01' },
    ],
    copay: result.data.copay,
    deductibleRemaining: result.data.deductibleRemaining,
    outOfPocketMax: result.data.outOfPocketMax,
  };
}

/**
 * Exchange clinical data for a member-provider pair.
 * @param {string} memberId
 * @param {string} providerId
 * @returns {Promise<object>}
 */
export async function exchangeClinicalData(memberId, providerId) {
  await delay();

  if (!memberId || !providerId) {
    return {
      success: false,
      error: 'Member ID and Provider ID are required for clinical data exchange.',
    };
  }

  return {
    success: true,
    conditions: [
      {
        code: 'E11.9',
        name: 'Type 2 Diabetes Mellitus',
        status: 'active',
        diagnosedDate: '2022-03-15',
      },
      {
        code: 'I10',
        name: 'Essential Hypertension',
        status: 'active',
        diagnosedDate: '2021-08-01',
      },
      {
        code: 'E78.5',
        name: 'Hyperlipidemia',
        status: 'active',
        diagnosedDate: '2023-01-10',
      },
    ],
    medications: [
      { name: 'Metformin', dose: '500mg', frequency: 'BID', prescribedDate: '2024-01-15' },
      { name: 'Lisinopril', dose: '10mg', frequency: 'QD', prescribedDate: '2024-02-01' },
      { name: 'Atorvastatin', dose: '20mg', frequency: 'QD', prescribedDate: '2024-01-20' },
    ],
    recentLabs: [
      { name: 'HbA1c', value: '7.2%', date: '2024-05-15', referenceRange: '<7.0%' },
      { name: 'LDL', value: '110 mg/dL', date: '2024-05-15', referenceRange: '<100 mg/dL' },
      { name: 'eGFR', value: '72 mL/min', date: '2024-05-15', referenceRange: '>60 mL/min' },
    ],
    careGaps: [
      { description: 'Annual Diabetic Eye Exam', status: 'open', dueDate: '2024-09-01' },
      { description: 'Foot Exam', status: 'open', dueDate: '2024-09-01' },
      { description: 'Flu Vaccination', status: 'closed', completedDate: '2023-10-15' },
    ],
    lastVisit: '2024-05-15',
  };
}

/**
 * Request a FHIR-like clinical summary for a member.
 * @param {string} memberId
 * @returns {Promise<object>}
 */
export async function requestClinicalSummary(memberId) {
  await delay(400 + Math.random() * 400);

  if (!memberId) {
    return {
      success: false,
      error: 'Member ID is required for clinical summary request.',
    };
  }

  return {
    success: true,
    resourceType: 'Bundle',
    type: 'document',
    timestamp: new Date().toISOString(),
    patient: {
      reference: `Patient/${memberId}`,
      display: `Member ${memberId}`,
    },
    entries: [
      {
        resource: {
          resourceType: 'Condition',
          code: { coding: [{ system: 'ICD-10', code: 'E11.9', display: 'Type 2 Diabetes Mellitus' }] },
          clinicalStatus: 'active',
          onsetDateTime: '2022-03-15',
        },
      },
      {
        resource: {
          resourceType: 'Condition',
          code: { coding: [{ system: 'ICD-10', code: 'I10', display: 'Essential Hypertension' }] },
          clinicalStatus: 'active',
          onsetDateTime: '2021-08-01',
        },
      },
      {
        resource: {
          resourceType: 'MedicationStatement',
          medicationCodeableConcept: { text: 'Metformin 500mg BID' },
          status: 'active',
          effectivePeriod: { start: '2024-01-15' },
        },
      },
      {
        resource: {
          resourceType: 'Observation',
          code: { text: 'HbA1c' },
          valueString: '7.2%',
          effectiveDateTime: '2024-05-15',
        },
      },
    ],
  };
}
