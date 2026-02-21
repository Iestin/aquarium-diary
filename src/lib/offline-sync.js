import { openDB } from 'idb';
import { logEntryModel } from '../models/logEntry';

const DB_NAME = 'aquarium-logs-db';
const STORE_NAME = 'logEntries';

let db;

async function initDB() {
  if (!db) {
    db = await openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        }
      },
    });
  }
}

async function addLogEntry(logEntry) {
  await initDB();
  return db.add(STORE_NAME, logEntry);
}

async function getLogEntries() {
  await initDB();
  return db.getAll(STORE_NAME);
}

async function syncLogEntries() {
  await initDB();
  const entries = await db.getAll(STORE_NAME);

  // Simulate syncing with a server
  for (const entry of entries) {
    try {
      await logEntryModel.create(entry);
      await db.delete(STORE_NAME, entry.id);
    } catch (error) {
      console.error('Failed to sync log entry:', error);
    }
  }
}

export { addLogEntry, getLogEntries, syncLogEntries };