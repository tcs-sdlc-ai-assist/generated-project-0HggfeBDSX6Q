/**
 * PII Masking Utility — pure functions for masking personally identifiable
 * information in UI displays and logs.
 *
 * Reference date: 2024-06-11
 */

const PII_FIELD_NAMES = new Set([
  'ssn',
  'ccid',
  'appin',
  'name',
  'firstname',
  'lastname',
  'dob',
  'dateofbirth',
  'address',
  'street',
  'zip',
  'phone',
  'email',
]);

/**
 * Simple string hash for consistent pseudonym generation.
 * @param {string} str
 * @returns {number}
 */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Mask SSN: "123-45-6789" → "XXX-XX-6789"
 * @param {string|null|undefined} ssn
 * @returns {string}
 */
export function maskSSN(ssn) {
  if (!ssn || typeof ssn !== 'string') return 'N/A';
  const cleaned = ssn.replace(/\D/g, '');
  if (cleaned.length < 4) return 'N/A';
  const last4 = cleaned.slice(-4);
  return `XXX-XX-${last4}`;
}

/**
 * Mask CCID: "123456789" → "*****6789"
 * @param {string|null|undefined} ccid
 * @returns {string}
 */
export function maskCCID(ccid) {
  if (!ccid || typeof ccid !== 'string') return 'N/A';
  const cleaned = ccid.replace(/\D/g, '');
  if (cleaned.length < 4) return 'N/A';
  const last4 = cleaned.slice(-4);
  const stars = '*'.repeat(Math.max(0, cleaned.length - 4));
  return `${stars}${last4}`;
}

/**
 * Mask APPIN: "APP123456" → "APP****56"
 * @param {string|null|undefined} appin
 * @returns {string}
 */
export function maskAPPIN(appin) {
  if (!appin || typeof appin !== 'string') return 'N/A';
  if (appin.length <= 5) return 'N/A';
  const prefix = appin.slice(0, 3);
  const suffix = appin.slice(-2);
  const middleLen = appin.length - 5;
  const stars = '*'.repeat(Math.max(0, middleLen));
  return `${prefix}${stars}${suffix}`;
}

/**
 * Mask name: "Jane Doe" → "Member 1234" (consistent per memberId)
 * @param {string|null|undefined} name
 * @param {string} [memberId]
 * @returns {string}
 */
export function maskName(name, memberId) {
  if (!name || typeof name !== 'string') return 'N/A';
  const id = memberId || name;
  const hash = hashString(id);
  const suffix = String(hash % 10000).padStart(4, '0');
  return `Member ${suffix}`;
}

/**
 * Mask DOB: "1980-05-15" → "****-**-15"
 * @param {string|null|undefined} dob
 * @returns {string}
 */
export function maskDOB(dob) {
  if (!dob || typeof dob !== 'string') return 'N/A';
  const parts = dob.split('-');
  if (parts.length !== 3) return 'N/A';
  const day = parts[2];
  return `****-**-${day}`;
}

/**
 * Mask address: "123 Main St, Springfield, IL 62701" → "*** Main St, Springfield, IL *****"
 * @param {string|null|undefined} address
 * @returns {string}
 */
export function maskAddress(address) {
  if (!address || typeof address !== 'string') return 'N/A';
  let result = address;
  result = result.replace(/^\d+/, (match) => '*'.repeat(match.length));
  result = result.replace(/\b\d{5}(-\d{4})?\b/g, (match) => '*'.repeat(match.length));
  return result;
}

/**
 * Generic PII masker — detects field type and applies correct mask.
 * @param {string|null|undefined} value
 * @param {string} fieldType — one of 'ssn', 'ccid', 'appin', 'name', 'dob', 'address'
 * @param {string} [memberId]
 * @returns {string}
 */
export function maskPII(value, fieldType, memberId) {
  if (!value || typeof value !== 'string') return 'N/A';

  switch (fieldType) {
    case 'ssn':
      return maskSSN(value);
    case 'ccid':
      return maskCCID(value);
    case 'appin':
      return maskAPPIN(value);
    case 'name':
    case 'firstName':
    case 'lastName':
      return maskName(value, memberId);
    case 'dob':
    case 'dateOfBirth':
      return maskDOB(value);
    case 'address':
    case 'street':
      return maskAddress(value);
    case 'zip':
      return value.replace(/\d/g, '*');
    case 'phone':
      return value.replace(/\d(?=.{4})/g, '*');
    case 'email': {
      const atIndex = value.indexOf('@');
      if (atIndex <= 1) return 'N/A';
      const local = value.slice(0, atIndex);
      const domain = value.slice(atIndex);
      const maskedLocal = local[0] + '*'.repeat(Math.max(0, local.length - 2)) + local[local.length - 1];
      return maskedLocal + domain;
    }
    default:
      return value;
  }
}

/**
 * Deep mask an object — recursively masks all PII fields.
 * @param {*} obj
 * @param {string} [memberId]
 * @returns {*}
 */
export function maskObject(obj, memberId) {
  if (obj === null || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => maskObject(item, memberId));
  }

  if (typeof obj === 'object') {
    const result = {};
    for (const key of Object.keys(obj)) {
      const lowerKey = key.toLowerCase();
      const value = obj[key];

      if (PII_FIELD_NAMES.has(lowerKey) && typeof value === 'string') {
        result[key] = maskPII(value, lowerKey, memberId);
      } else if (typeof value === 'object') {
        result[key] = maskObject(value, memberId);
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  return obj;
}
