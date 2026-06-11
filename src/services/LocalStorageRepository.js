/**
 * LocalStorage Repository — abstracted CRUD for all CSNP entities.
 *
 * All data stored under the `csnp_` prefix. Each collection is a separate
 * localStorage key. All functions are synchronous.
 */

const STORAGE_PREFIX = 'csnp_';

let _idCounter = Date.now();

/**
 * Generate a unique identifier.
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  _idCounter += 1;
  return `${_idCounter}-${Date.now().toString(36)}`;
}

/**
 * Read a collection from localStorage.
 * @param {string} collection
 * @returns {Array}
 */
function readCollection(collection) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${collection}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Write a collection to localStorage.
 * @param {string} collection
 * @param {Array} data
 * @returns {{ success: boolean, error?: string }}
 */
function writeCollection(collection, data) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${collection}`, JSON.stringify(data));
    return { success: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      console.warn(`[LocalStorageRepository] Quota exceeded writing collection "${collection}".`);
      return { success: false, error: 'Storage quota exceeded' };
    }
    console.warn(`[LocalStorageRepository] Error writing collection "${collection}":`, err);
    return { success: false, error: 'Storage write failed' };
  }
}

/**
 * Get all records of a collection.
 * @param {string} collection
 * @returns {Array}
 */
export function getAll(collection) {
  return readCollection(collection);
}

/**
 * Get one record by id.
 * @param {string} collection
 * @param {string} id
 * @returns {object|null}
 */
export function getById(collection, id) {
  if (!id) return null;
  const records = readCollection(collection);
  return records.find((r) => r.id === id) || null;
}

/**
 * Create a new record. Auto-generates id if not provided.
 * @param {string} collection
 * @param {object} record
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function create(collection, record) {
  if (!record || typeof record !== 'object') {
    return { success: false, error: 'Invalid record' };
  }

  const records = readCollection(collection);
  const newRecord = {
    id: record.id || generateId(),
    ...record,
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  records.push(newRecord);
  const result = writeCollection(collection, records);
  if (!result.success) return result;

  return { success: true, data: newRecord };
}

/**
 * Update an existing record.
 * @param {string} collection
 * @param {string} id
 * @param {object} updates
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export function update(collection, id, updates) {
  if (!id || !updates || typeof updates !== 'object') {
    return { success: false, error: 'Invalid id or updates' };
  }

  const records = readCollection(collection);
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) {
    return { success: false, error: `Record "${id}" not found in "${collection}"` };
  }

  records[index] = {
    ...records[index],
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };

  const result = writeCollection(collection, records);
  if (!result.success) return result;

  return { success: true, data: records[index] };
}

/**
 * Delete a record.
 * @param {string} collection
 * @param {string} id
 * @returns {{ success: boolean, error?: string }}
 */
export function remove(collection, id) {
  if (!id) {
    return { success: false, error: 'Invalid id' };
  }

  const records = readCollection(collection);
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) {
    return { success: false, error: `Record "${id}" not found in "${collection}"` };
  }

  records.splice(index, 1);
  return writeCollection(collection, records);
}

/**
 * Query records with a filter predicate.
 * @param {string} collection
 * @param {function} predicate — receives each record, returns boolean
 * @returns {Array}
 */
export function query(collection, predicate) {
  if (typeof predicate !== 'function') {
    return readCollection(collection);
  }
  return readCollection(collection).filter(predicate);
}

/**
 * Seed initial data if the collection is empty.
 * @param {string} collection
 * @param {Array} defaultData
 * @returns {{ success: boolean, data?: Array, error?: string }}
 */
export function seedIfEmpty(collection, defaultData) {
  if (!Array.isArray(defaultData)) {
    return { success: false, error: 'defaultData must be an array' };
  }

  const existing = readCollection(collection);
  if (existing.length > 0) {
    return { success: true, data: existing };
  }

  const seeded = defaultData.map((record) => ({
    id: record.id || generateId(),
    ...record,
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  const result = writeCollection(collection, seeded);
  if (!result.success) return result;

  return { success: true, data: seeded };
}

/**
 * Clear all CSNP data from localStorage.
 */
export function clearAll() {
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((key) => localStorage.removeItem(key));
}
