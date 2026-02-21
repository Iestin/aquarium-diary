import { Capacitor } from '@capacitor/core';
import { SQLiteDBConnection, SQLiteConnection } from '@capacitor-community/sqlite';

let db: SQLiteDBConnection | null = null;
let sqlite: SQLiteConnection | null = null;

export async function initDatabase() {
  if (Capacitor.getPlatform() === 'web') {
    // For web, we'll use sql.js or similar in the future
    throw new Error('Database not initialized for web platform');
  }

  if (!sqlite) {
    sqlite = new SQLiteConnection();
  }

  if (!db) {
    db = await sqlite.createConnection(
      'tank-app-db',
      false,
      'no-encryption',
      1
    );
    await db.open();
  }

  return db;
}

export async function closeDatabase() {
  if (db) {
    await db.close();
    db = null;
  }
}

export async function migrateFromDesktop(dbPath: string) {
  if (Capacitor.getPlatform() === 'web') {
    throw new Error('Migration not supported on web platform');
  }

  // This would be implemented based on the actual desktop database format
  console.log('Starting migration from desktop database at:', dbPath);
  // Implementation would involve reading from the desktop database and inserting into the mobile database
}