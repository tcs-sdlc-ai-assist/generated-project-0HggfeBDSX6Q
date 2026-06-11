/**
 * CSNP Eligibility Rule Engine — pure functions for evaluating member
 * eligibility based on ICD-10 diagnosis codes.
 *
 * Reference date: 2024-06-11
 */

const ICD_CONDITION_MAP = [
  { pattern: /^E11\./, condition: 'Diabetes', priority: 1, description: 'Type 2 diabetes mellitus' },
  { pattern: /^I10$/, condition: 'Cardiovascular', priority: 2, description: 'Essential (primary) hypertension' },
  { pattern: /^I25\./, condition: 'Cardiovascular', priority: 2, description: 'Chronic ischemic heart disease' },
  { pattern: /^I50\./, condition: 'Cardiovascular', priority: 2, description: 'Heart failure' },
  { pattern: /^J44\./, condition: 'COPD', priority: 3, description: 'Chronic obstructive pulmonary disease' },
  { pattern: /^N18\./, condition: 'CKD', priority: 4, description: 'Chronic kidney disease' },
  { pattern: /^F32\./, condition: 'Mental Health', priority: 5, description: 'Major depressive disorder' },
  { pattern: /^G40\./, condition: 'Neurological', priority: 6, description: 'Epilepsy' },
];

const REFERENCE_DATE = '2024-06-11';

/**
 * Validate an ICD-10 code format.
 * Accepts: letter + 2 digits, optionally "." + 1-4 alphanumeric chars.
 * @param {string} code
 * @returns {boolean}
 */
export function validateICDCode(code) {
  if (!code || typeof code !== 'string') return false;
  const trimmed = code.trim().toUpperCase();
  return /^[A-Z]\d{2}(\.\d{1,4}[A-Za-z]?)?$/.test(trimmed);
}

/**
 * Return the human-readable condition name for an ICD-10 code.
 * @param {string} code
 * @returns {string}
 */
export function getConditionName(code) {
  if (!code || typeof code !== 'string') return 'Unknown';
  const trimmed = code.trim().toUpperCase();
  for (let i = 0; i < ICD_CONDITION_MAP.length; i++) {
    if (ICD_CONDITION_MAP[i].pattern.test(trimmed)) {
      return ICD_CONDITION_MAP[i].condition;
    }
  }
  return 'Unknown';
}

/**
 * Evaluate CSNP eligibility for a member based on ICD-10 codes.
 *
 * @param {object} memberData — { id, ... }
 * @param {string[]} icdCodes — array of ICD-10 code strings
 * @param {string|null} effectiveDate — ISO date string
 * @param {string|null} retroDate — ISO date string
 * @returns {{
 *   eligible: boolean,
 *   conditions: Array<{code: string, description: string, priority: number, condition: string}>,
 *   determination: string,
 *   effectiveDate: string|null,
 *   retroDate: string|null,
 *   warnings: string[],
 *   needsReverification: boolean
 * }}
 */
export function evaluateEligibility(memberData, icdCodes, effectiveDate, retroDate) {
  const warnings = [];

  if (!memberData || !memberData.id) {
    return {
      eligible: false,
      conditions: [],
      determination: 'Member data is required for eligibility evaluation.',
      effectiveDate: effectiveDate || null,
      retroDate: retroDate || null,
      warnings: ['Missing member data'],
      needsReverification: false,
    };
  }

  if (!Array.isArray(icdCodes) || icdCodes.length === 0) {
    return {
      eligible: false,
      conditions: [],
      determination: 'At least one valid ICD-10 code is required.',
      effectiveDate: effectiveDate || null,
      retroDate: retroDate || null,
      warnings: ['No ICD-10 codes provided'],
      needsReverification: false,
    };
  }

  const validCodes = [];
  const invalidCodes = [];
  for (let i = 0; i < icdCodes.length; i++) {
    const code = icdCodes[i];
    if (validateICDCode(code)) {
      validCodes.push(code.trim().toUpperCase());
    } else {
      invalidCodes.push(code);
    }
  }

  if (invalidCodes.length > 0) {
    warnings.push('Invalid ICD-10 codes ignored: ' + invalidCodes.join(', '));
  }

  if (validCodes.length === 0) {
    return {
      eligible: false,
      conditions: [],
      determination: 'No valid ICD-10 codes provided. Please enter at least one valid code.',
      effectiveDate: effectiveDate || null,
      retroDate: retroDate || null,
      warnings,
      needsReverification: false,
    };
  }

  const conditions = [];
  const seenConditions = new Set();

  for (let i = 0; i < validCodes.length; i++) {
    const code = validCodes[i];
    for (let j = 0; j < ICD_CONDITION_MAP.length; j++) {
      const entry = ICD_CONDITION_MAP[j];
      if (entry.pattern.test(code)) {
        if (!seenConditions.has(entry.condition)) {
          seenConditions.add(entry.condition);
          conditions.push({
            code,
            description: entry.description,
            priority: entry.priority,
            condition: entry.condition,
          });
        }
        break;
      }
    }
  }

  conditions.sort(function (a, b) {
    return a.priority - b.priority;
  });

  const primaryCondition = conditions.length > 0 ? conditions[0].condition : null;

  if (retroDate && effectiveDate) {
    const effective = new Date(effectiveDate);
    const retro = new Date(retroDate);
    const diffMs = effective.getTime() - retro.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays > 90) {
      warnings.push('Retro date is more than 90 days before effective date.');
    }

    if (retro.getTime() > effective.getTime()) {
      warnings.push('Retro date cannot be after effective date.');
    }
  }

  let needsReverification = false;
  if (effectiveDate) {
    const effective = new Date(effectiveDate);
    const now = new Date(REFERENCE_DATE);
    const diffMs = now.getTime() - effective.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays > 365) {
      needsReverification = true;
      warnings.push(
        'Eligibility was determined more than 365 days ago. Re-verification is recommended.'
      );
    }
  }

  const eligible = conditions.length > 0;

  let determination;
  if (eligible) {
    const condCount = conditions.length;
    determination =
      'Member is eligible for CSNP under ' +
      primaryCondition +
      ' (' +
      condCount +
      ' qualifying condition' +
      (condCount > 1 ? 's' : '') +
      ').';
  } else {
    determination =
      'Member is not eligible for CSNP. No qualifying chronic conditions found.';
  }

  return {
    eligible,
    conditions,
    determination,
    effectiveDate: effectiveDate || null,
    retroDate: retroDate || null,
    warnings,
    needsReverification,
  };
}
