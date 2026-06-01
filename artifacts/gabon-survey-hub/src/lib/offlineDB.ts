const DB_NAME = "gabon-survey-offline";
const DB_VERSION = 1;
const STORES = {
  PENDING_RESPONSES: "pending_responses",
  CACHED_SURVEYS: "cached_surveys",
} as const;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORES.PENDING_RESPONSES)) {
        db.createObjectStore(STORES.PENDING_RESPONSES, { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORES.CACHED_SURVEYS)) {
        db.createObjectStore(STORES.CACHED_SURVEYS, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export interface PendingResponse {
  id?: number;
  surveyId: string;
  answers: Record<string, unknown>;
  submittedAt: string;
  token: string;
}

export async function savePendingResponse(data: Omit<PendingResponse, "id">): Promise<number> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PENDING_RESPONSES, "readwrite");
    const req = tx.objectStore(STORES.PENDING_RESPONSES).add(data);
    req.onsuccess = () => resolve(req.result as number);
    req.onerror = () => reject(req.error);
  });
}

export async function getPendingResponses(): Promise<PendingResponse[]> {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.PENDING_RESPONSES, "readonly");
    const req = tx.objectStore(STORES.PENDING_RESPONSES).getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function deletePendingResponse(id: number): Promise<void> {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.PENDING_RESPONSES, "readwrite");
    tx.objectStore(STORES.PENDING_RESPONSES).delete(id);
    tx.oncomplete = () => resolve();
  });
}

export async function countPendingResponses(): Promise<number> {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.PENDING_RESPONSES, "readonly");
    const req = tx.objectStore(STORES.PENDING_RESPONSES).count();
    req.onsuccess = () => resolve(req.result);
  });
}

export async function cacheSurvey(survey: Record<string, unknown>): Promise<void> {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.CACHED_SURVEYS, "readwrite");
    tx.objectStore(STORES.CACHED_SURVEYS).put(survey);
    tx.oncomplete = () => resolve();
  });
}

export async function getCachedSurveys(): Promise<Record<string, unknown>[]> {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.CACHED_SURVEYS, "readonly");
    const req = tx.objectStore(STORES.CACHED_SURVEYS).getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function registerServiceWorker(): Promise<void> {
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("/sw.js");
    } catch {}
  }
}
