import { openDB } from 'idb';

const dbPromise = openDB('aquarium-logs', 1, {
  upgrade(db) {
    db.createObjectStore('tank-data', { keyPath: 'id', autoIncrement: true });
    db.createObjectStore('pending-writes', { keyPath: 'timestamp', autoIncrement: true });
  },
});

export async function saveTankData(data) {
  const db = await dbPromise;
  if (navigator.onLine) {
    try {
      // Simulate network request
      await fetch('/api/tank-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (error) {
      db.add('pending-writes', { data, timestamp: Date.now() });
    }
  } else {
    db.add('pending-writes', { data, timestamp: Date.now() });
  }
}

export async function syncPendingWrites() {
  const db = await dbPromise;
  const tx = db.transaction(['tank-data', 'pending-writes'], 'readwrite');
  const pendingWritesStore = tx.objectStore('pending-writes');
  const tankDataStore = tx.objectStore('tank-data');

  for (const record of await pendingWritesStore.getAll()) {
    try {
      await fetch('/api/tank-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record.data),
      });
      pendingWritesStore.delete(record.timestamp);
    } catch (error) {
      // Do nothing, retry later
    }
  }

  await tx.done;
}