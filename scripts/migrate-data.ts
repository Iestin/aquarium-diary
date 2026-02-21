import { execQuery } from '../src/lib/db/sqljs-client';
import * as fs from 'fs/promises';
import path from 'path';

async function migrateData() {
  const tables = [
    'tanks',
    'parameters',
    'livestock',
    'logs'
  ];

  for (const table of tables) {
    const data = await execQuery(`SELECT * FROM ${table}`);
    if (data.length > 0) {
      const jsonPath = path.join(__dirname, `${table}.json`);
      await fs.writeFile(jsonPath, JSON.stringify(data));
      console.log(`Migrated data from ${table} to ${jsonPath}`);
    }
  }

  console.log('Data migration completed successfully.');
}

migrateData().catch(err => {
  console.error('Error during data migration:', err);
});