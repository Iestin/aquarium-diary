import { initDatabase } from './database';

export async function setupDatabase() {
  const db = await initDatabase();
  
  // Create tables if they don't exist
  await db.execute(`
    CREATE TABLE IF NOT EXISTS tanks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      capacity REAL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS parameters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tank_id INTEGER,
      parameter_name TEXT NOT NULL,
      value REAL,
      unit TEXT,
      recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tank_id) REFERENCES tanks(id)
    )
  `);
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS livestock (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tank_id INTEGER,
      species TEXT NOT NULL,
      count INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tank_id) REFERENCES tanks(id)
    )
  `);
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tank_id INTEGER,
      action TEXT NOT NULL,
      description TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tank_id) REFERENCES tanks(id)
    )
  `);
  
  console.log('Database setup completed');
}