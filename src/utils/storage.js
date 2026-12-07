/**
 * IndexedDB primary persistence for ProofLens audit history & profile handle,
 * with automatic localStorage fallback for restricted browser contexts.
 */

const DB_NAME = 'prooflens-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const FALLBACK_AUDITS_KEY = 'prooflens-saved-audits';
const FALLBACK_HANDLE_KEY = 'prooflens-signed-in-handle';
const FALLBACK_BATCH_KEY = 'prooflens-batch-results';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function loadAuditsFromStorage(fallbackReport) {
  try {
    const fromIdb = await idbGet('audits');
    if (Array.isArray(fromIdb) && fromIdb.length > 0) return fromIdb;
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(FALLBACK_AUDITS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage error
  }
  return [fallbackReport];
}

export async function saveAuditsToStorage(audits) {
  const trimmed = Array.isArray(audits) ? audits.slice(0, 15) : [];
  try {
    await idbSet('audits', trimmed);
  } catch {
    // Ignore IDB failure and fallback
  }
  try {
    localStorage.setItem(FALLBACK_AUDITS_KEY, JSON.stringify(trimmed.slice(0, 8)));
  } catch {
    // Ignore localStorage quota failure
  }
}

export async function loadHandleFromStorage() {
  try {
    const fromIdb = await idbGet('handle');
    if (typeof fromIdb === 'string' && fromIdb) return fromIdb;
  } catch {
    // Fallback
  }
  try {
    return localStorage.getItem(FALLBACK_HANDLE_KEY);
  } catch {
    return null;
  }
}

export async function saveHandleToStorage(handle) {
  try {
    await idbSet('handle', handle || '');
  } catch {
    // Fallback
  }
  try {
    if (handle) {
      localStorage.setItem(FALLBACK_HANDLE_KEY, handle);
    } else {
      localStorage.removeItem(FALLBACK_HANDLE_KEY);
    }
  } catch {
    // Ignore
  }
}

export async function loadBatchFromStorage() {
  try {
    const fromIdb = await idbGet('batchResults');
    if (fromIdb && Array.isArray(fromIdb.results)) return fromIdb;
  } catch {
    // Fallback
  }
  try {
    const raw = localStorage.getItem(FALLBACK_BATCH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.results)) return parsed;
    }
  } catch {
    // Ignore
  }
  return null;
}

export async function saveBatchToStorage(batchState) {
  try {
    await idbSet('batchResults', batchState);
  } catch {
    // Fallback
  }
  try {
    if (batchState && Array.isArray(batchState.results) && batchState.results.length > 0) {
      localStorage.setItem(FALLBACK_BATCH_KEY, JSON.stringify(batchState));
    } else {
      localStorage.removeItem(FALLBACK_BATCH_KEY);
    }
  } catch {
    // Ignore
  }
}
