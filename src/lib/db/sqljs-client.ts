import initSqlJs from 'sql.js';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

let db: SQL.Database | null = null;
let sqlInitPromise: Promise<void> | null = null;

async function initDb() {
  if (sqlInitPromise) {
    await sqlInitPromise;
  } else {
    sqlInitPromise = new Promise(async (resolve, reject) => {
      try {
        const SQL = await initSqlJs();
        const dbPath = path.join(__dirname, 'aquarium-diary.db');
        let buffer: Uint8Array | null = null;

        try {
          buffer = await readFile(dbPath);
        } catch (err) {
          // If the file doesn't exist, create a new database
        }

        db = new SQL.Database(buffer);

        const tables = [
          'CREATE TABLE IF NOT EXISTS tanks (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, volume REAL)',
          'CREATE TABLE IF NOT EXISTS parameters (id INTEGER PRIMARY KEY AUTOINCREMENT, tank_id INTEGER, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP, ph REAL, temperature REAL, FOREIGN KEY(tank_id) REFERENCES tanks(id))',
          'CREATE TABLE IF NOT EXISTS livestock (id INTEGER PRIMARY KEY AUTOINCREMENT, tank_id INTEGER, name TEXT, species TEXT, quantity INTEGER, FOREIGN KEY(tank_id) REFERENCES tanks(id))',
          'CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP, message TEXT)'
        ];

        tables.forEach(table => {
          db?.run(table);
        });

        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  await sqlInitPromise;
}

async function saveDb() {
  if (!db) return;

  const data = db.export();
  const buffer = Buffer.from(data);
  const dbPath = path.join(__dirname, 'aquarium-diary.db');
  await writeFile(dbPath, buffer);
}

export async function execQuery(query: string): Promise<any[]> {
  await initDb();

  try {
    const results = db?.exec(query) ?? [];
    return results;
  } finally {
    saveDb();
  }
}