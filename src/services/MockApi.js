/**
 * Mock API Layer — simulates all external integrations with realistic delays
 * and responses.
 *
 * Every function returns a Promise that resolves after a random delay
 * (200–800ms). Responses follow the shape:
 *   { success: boolean, data: object, message: string, timestamp: string }
 *
 * Reference date: 2024-06-11
 */

const REFERENCE_DATE = '2024-06-11';

/**
 * Simulate network delay (200–800ms random).
 * @returns {Promise<void>}
 */
function delay() {
  return new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 600));
}

/**
 * Determine if this call should succeed (90% success rate).
 * @returns {boolean}
 */
function shouldSucceed() {
  return Math.random() > 0.1;
}

/**
 * Build a standard response envelope.
 * @param {boolean} success
 * @param {object} data
 * @param {string} message
 * @returns {{ success: boolean, data: object, message: string, timestamp: string }}
 */
function envelope(success, data, message) {
  return {
    success,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// VCC — Document Validation
// ---------------------------------------------------------------------------

/**
 * Validate a list of documents against mock VCC rules.
 * @param {Array<{ type: string, id: string }>} documents
 * @returns {Promise<object>}
 */
export async function validateDocuments(documents) {
  await delay();

  if (!Array.isArray(documents) || documents.length === 0) {
    return envelope(false, null, 'No documents provided for validation.');
  }

  if (!shouldSucceed()) {
    return envelope(false, null, 'VCC validation service is temporarily unavailable. Please retry.');
  }

  const results = documents.map((doc, index) => {
    const isValid = Math.random() > 0.15;
    return {
      index,
      id: doc.id || `DOC-${index}`,
      type: doc.type || 'unknown',
      status: isValid ? 'valid' : Math.random() > 0.5 ? 'invalid' : 'missing',
      message: isValid
        ? 'Document validated successfully.'
        : 'Document failed validation — missing required fields.',
    };
  });

  return envelope(true, { documents: results }, 'Document validation complete.');
}

// ---------------------------------------------------------------------------
// ICoE — Data Enrichment
// ---------------------------------------------------------------------------

/**
 * Enrich member data with mock ICoE fields.
 * @param {object} memberData
 * @returns {Promise<object>}
 */
export async function enrichMemberData(memberData) {
  await delay();

  if (!memberData || typeof memberData !== 'object') {
    return envelope(false, null, 'Invalid member data provided for enrichment.');
  }

  if (!shouldSucceed()) {
    return envelope(false, null, 'ICoE enrichment service is currently unavailable. Please retry.');
  }

  const enriched = {
    ...memberData,
    enrichedBy: 'ICoE Mock Engine',
    enrichedAt: new Date().toISOString(),
    riskScore: Math.floor(Math.random() * 100) + 1,
    chronicConditions: ['Diabetes Type 2', 'Hypertension'],
    careGaps: ['A1C Screening', 'Blood Pressure Check'],
    predictedUtilization: Math.random() > 0.5 ? 'high' : 'moderate',
  };

  return envelope(true, enriched, 'Member data enriched successfully via ICoE.');
}

// ---------------------------------------------------------------------------
// IKA — CMS Submission
// ---------------------------------------------------------------------------

/**
 * Submit enrollment data to CMS via mock IKA integration.
 * @param {object} enrollment
 * @returns {Promise<object>}
 */
export async function submitToCMS(enrollment) {
  await delay();

  if (!enrollment || typeof enrollment !== 'object') {
    return envelope(false, null, 'Invalid enrollment data for CMS submission.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'CMS submission failed — IKA gateway returned HTTP 503. Please retry.'
    );
  }

  const submissionId = `CMS-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 10000)}`;

  return envelope(
    true,
    {
      submissionId,
      status: 'accepted',
      trackingNumber: `TRK${Math.floor(Math.random() * 900000) + 100000}`,
      submittedAt: new Date().toISOString(),
    },
    'Enrollment submitted to CMS successfully.'
  );
}

// ---------------------------------------------------------------------------
// TRR — Transaction Response
// ---------------------------------------------------------------------------

/**
 * Process a TRR (Transaction Response) for an enrollment.
 * @param {string} enrollmentId
 * @returns {Promise<object>}
 */
export async function processTRR(enrollmentId) {
  await delay();

  if (!enrollmentId) {
    return envelope(false, null, 'Enrollment ID is required for TRR processing.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'TRR processing failed — transaction timed out. Please retry.'
    );
  }

  const accepted = Math.random() > 0.2;

  return envelope(
    true,
    {
      enrollmentId,
      trrId: `TRR-${Date.now().toString(36).toUpperCase()}`,
      status: accepted ? 'accepted' : 'rejected',
      reason: accepted
        ? 'All validations passed.'
        : 'Member eligibility could not be verified against CMS records.',
      processedAt: new Date().toISOString(),
    },
    accepted ? 'TRR processed successfully.' : 'TRR returned with rejection.'
  );
}

// ---------------------------------------------------------------------------
// GuidingCare — Care Management
// ---------------------------------------------------------------------------

/**
 * Trigger a care management event in GuidingCare.
 * @param {string} memberId
 * @param {string} eventType
 * @returns {Promise<object>}
 */
export async function triggerCareManagement(memberId, eventType) {
  await delay();

  if (!memberId || !eventType) {
    return envelope(false, null, 'Member ID and event type are required.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'GuidingCare service is currently unreachable. Please retry.'
    );
  }

  const programId = `CP-${Date.now().toString(36).toUpperCase()}`;

  return envelope(
    true,
    {
      memberId,
      eventType,
      programId,
      programName: `Care Program — ${eventType.replace(/_/g, ' ')}`,
      enrollmentStatus: 'enrolled',
      startDate: REFERENCE_DATE,
      nextAssessmentDate: '2024-09-11',
    },
    `Care management triggered successfully for member ${memberId}.`
  );
}

// ---------------------------------------------------------------------------
// HL7/ADT — Hospital Admission
// ---------------------------------------------------------------------------

/**
 * Receive and acknowledge an HL7 ADT message.
 * @param {object} adtPayload
 * @returns {Promise<object>}
 */
export async function receiveADTMessage(adtPayload) {
  await delay();

  if (!adtPayload || typeof adtPayload !== 'object') {
    return envelope(false, null, 'Invalid ADT payload.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'ADT message rejected — HL7 parsing error in segment PID-3.'
    );
  }

  return envelope(
    true,
    {
      ackCode: 'AA',
      messageId: `ADT-${Date.now().toString(36).toUpperCase()}`,
      patientId: adtPayload.patientId || 'UNKNOWN',
      eventType: adtPayload.eventType || 'A01',
      receivedAt: new Date().toISOString(),
    },
    'ADT message acknowledged successfully.'
  );
}

// ---------------------------------------------------------------------------
// NASCO — Claims Processing
// ---------------------------------------------------------------------------

/**
 * Submit a claim to NASCO for processing.
 * @param {object} claimData
 * @returns {Promise<object>}
 */
export async function submitClaim(claimData) {
  await delay();

  if (!claimData || typeof claimData !== 'object') {
    return envelope(false, null, 'Invalid claim data.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'Claim submission failed — NASCO returned error code EDI-997. Please correct and resubmit.'
    );
  }

  const claimId = `CLM-${Date.now().toString(36).toUpperCase()}`;
  const adjudicationStatuses = ['paid', 'pending', 'denied'];
  const status = adjudicationStatuses[Math.floor(Math.random() * adjudicationStatuses.length)];

  return envelope(
    true,
    {
      claimId,
      status,
      adjudicationDate: new Date().toISOString(),
      amount: (Math.random() * 5000 + 100).toFixed(2),
      memberResponsibility: (Math.random() * 500).toFixed(2),
    },
    `Claim ${claimId} submitted and adjudicated as "${status}".`
  );
}

// ---------------------------------------------------------------------------
// Facets — Billing
// ---------------------------------------------------------------------------

/**
 * Process billing for a claim via Facets.
 * @param {string} claimId
 * @returns {Promise<object>}
 */
export async function processBilling(claimId) {
  await delay();

  if (!claimId) {
    return envelope(false, null, 'Claim ID is required for billing.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'Billing processing failed — Facets returned a system error. Please retry.'
    );
  }

  return envelope(
    true,
    {
      claimId,
      billingId: `BIL-${Date.now().toString(36).toUpperCase()}`,
      status: 'processed',
      invoiceNumber: `INV-${Math.floor(Math.random() * 900000) + 100000}`,
      processedAt: new Date().toISOString(),
    },
    `Billing processed successfully for claim ${claimId}.`
  );
}

// ---------------------------------------------------------------------------
// FHIR — Clinical Data Exchange
// ---------------------------------------------------------------------------

/**
 * Exchange FHIR data for a given resource type and query.
 * @param {string} resourceType — e.g. 'Patient', 'Observation', 'Condition'
 * @param {object} query
 * @returns {Promise<object>}
 */
export async function exchangeFHIRData(resourceType, query) {
  await delay();

  if (!resourceType) {
    return envelope(false, null, 'FHIR resource type is required.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      `FHIR server returned 500 for resource "${resourceType}". Please retry.`
    );
  }

  const bundle = {
    resourceType: 'Bundle',
    type: 'searchset',
    total: Math.floor(Math.random() * 5) + 1,
    entry: [
      {
        resource: {
          resourceType,
          id: `FHIR-${Date.now().toString(36)}`,
          meta: {
            versionId: '1',
            lastUpdated: new Date().toISOString(),
          },
        },
      },
    ],
  };

  return envelope(
    true,
    { bundle, query },
    `FHIR ${resourceType} data retrieved successfully.`
  );
}

// ---------------------------------------------------------------------------
// Prior Auth
// ---------------------------------------------------------------------------

/**
 * Request prior authorization for a service.
 * @param {object} authRequest
 * @returns {Promise<object>}
 */
export async function requestPriorAuth(authRequest) {
  await delay();

  if (!authRequest || typeof authRequest !== 'object') {
    return envelope(false, null, 'Invalid prior authorization request.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'Prior authorization request failed — service requires additional clinical documentation.'
    );
  }

  const decision = Math.random() > 0.25 ? 'approved' : 'denied';
  const authId = `PA-${Date.now().toString(36).toUpperCase()}`;

  return envelope(
    true,
    {
      authId,
      decision,
      effectiveDate: REFERENCE_DATE,
      expirationDate: '2024-12-11',
      reason:
        decision === 'approved'
          ? 'Medical necessity confirmed.'
          : 'Insufficient clinical evidence for medical necessity.',
    },
    `Prior authorization ${decision} — reference ${authId}.`
  );
}

// ---------------------------------------------------------------------------
// Eligibility Exchange
// ---------------------------------------------------------------------------

/**
 * Check eligibility for a member-provider pair.
 * @param {string} memberId
 * @param {string} providerId
 * @returns {Promise<object>}
 */
export async function checkEligibilityExchange(memberId, providerId) {
  await delay();

  if (!memberId || !providerId) {
    return envelope(false, null, 'Member ID and Provider ID are required for eligibility check.');
  }

  if (!shouldSucceed()) {
    return envelope(
      false,
      null,
      'Eligibility exchange service is temporarily unavailable. Please retry.'
    );
  }

  const eligible = Math.random() > 0.15;

  return envelope(
    true,
    {
      memberId,
      providerId,
      eligible,
      planCode: 'CSNP-001',
      effectiveDate: REFERENCE_DATE,
      copay: eligible ? '$25.00' : null,
      deductibleRemaining: eligible ? `$${(Math.random() * 1000).toFixed(2)}` : null,
      outOfPocketMax: eligible ? '$3,000.00' : null,
    },
    eligible
      ? 'Member is eligible for services with this provider.'
      : 'Member is not eligible — coverage period has ended or provider is out of network.'
  );
}
