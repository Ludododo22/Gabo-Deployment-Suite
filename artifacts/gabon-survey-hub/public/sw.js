const CACHE_NAME = "gabon-survey-hub-v1";
const OFFLINE_URLS = [
  "/",
  "/login",
  "/register",
  "/dashboard",
  "/surveys",
  "/team",
  "/sync",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) => {
      return Promise.all(
        names
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && request.method === "GET") {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      return (
        cached ||
        fetch(request)
          .then((response) => {
            if (response.ok) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => caches.match("/"))
      );
    })
  );
});

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-responses") {
    event.waitUntil(syncOfflineResponses());
  }
});

async function syncOfflineResponses() {
  const db = await openIndexedDB();
  const pendingResponses = await getPendingResponses(db);
  for (const response of pendingResponses) {
    try {
      await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${response.token}` },
        body: JSON.stringify(response.data),
      });
      await markAsSynced(db, response.id);
    } catch {}
  }
}

function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("gabon-survey-offline", 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("pending_responses")) {
        db.createObjectStore("pending_responses", { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function getPendingResponses(db) {
  return new Promise((resolve) => {
    const tx = db.transaction("pending_responses", "readonly");
    const store = tx.objectStore("pending_responses");
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

function markAsSynced(db, id) {
  return new Promise((resolve) => {
    const tx = db.transaction("pending_responses", "readwrite");
    tx.objectStore("pending_responses").delete(id);
    tx.oncomplete = resolve;
  });
}
