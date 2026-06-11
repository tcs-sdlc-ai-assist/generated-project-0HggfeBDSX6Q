/**
 * Network Restriction Service — enforces provider network rules.
 *
 * All functions read from localStorage via LocalStorageRepository.
 */

import { getAll, getById } from './LocalStorageRepository';

/**
 * Check whether a provider is in-network.
 * @param {string} providerId
 * @returns {boolean}
 */
export function isInNetwork(providerId) {
  if (!providerId) return false;
  const provider = getById('providers', providerId);
  if (!provider) return false;
  return provider.networkStatus === 'In-Network';
}

/**
 * Validate a referral between two providers for a member.
 * @param {string} memberId
 * @param {string} fromProviderId
 * @param {string} toProviderId
 * @returns {{ valid: boolean, reason: string }}
 */
export function validateReferral(memberId, fromProviderId, toProviderId) {
  if (!memberId || !fromProviderId || !toProviderId) {
    return { valid: false, reason: 'Member ID, referring provider, and target provider are all required.' };
  }

  const fromProvider = getById('providers', fromProviderId);
  const toProvider = getById('providers', toProviderId);
  const member = getById('members', memberId);

  if (!fromProvider) {
    return { valid: false, reason: 'Referring provider not found.' };
  }

  if (!toProvider) {
    return { valid: false, reason: 'Target provider not found.' };
  }

  if (!member) {
    return { valid: false, reason: 'Member not found.' };
  }

  if (fromProvider.networkStatus !== 'In-Network') {
    return {
      valid: false,
      reason: `Referring provider "${fromProvider.name}" is out-of-network.`,
    };
  }

  if (toProvider.networkStatus !== 'In-Network') {
    return {
      valid: false,
      reason: `Target provider "${toProvider.name}" is out-of-network.`,
    };
  }

  if (member.pcpProviderId && member.pcpProviderId !== fromProviderId) {
    const pcp = getById('providers', member.pcpProviderId);
    return {
      valid: false,
      reason: `Referring provider must be the member's assigned PCP${pcp ? ` (${pcp.name})` : ''}.`,
    };
  }

  return { valid: true, reason: 'Referral is valid.' };
}

/**
 * Get all in-network providers.
 * @returns {Array}
 */
export function getNetworkProviders() {
  const providers = getAll('providers');
  return providers.filter((p) => p.networkStatus === 'In-Network');
}

/**
 * Get a standardized out-of-network error message.
 * @param {string} providerName
 * @returns {string}
 */
export function getOutOfNetworkMessage(providerName) {
  const name = providerName || 'This provider';
  return `${name} is out-of-network. Please select an in-network provider or contact network management to initiate a single-case agreement.`;
}
