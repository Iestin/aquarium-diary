import { execQuery } from './sqljs-client';

async function migrateDatabase() {
  // Example migration logic
  // This is a placeholder and should be replaced with actual migration steps
  const migrations = [
    {
      version: '1.0',
      queries: [
        'ALTER TABLE tanks ADD COLUMN location TEXT'
      ]
    }
  ];

  for (const { version, queries } of migrations) {
    try {
      for (const query of queries) {
        await execQuery(query);
      }
      console.log(`Successfully applied migration ${version}`);
    } catch (err) {
      console.error(`Failed to apply migration ${version}:`, err);
      throw err;
    }
  }
}

migrateDatabase().catch(err => {
  console.error('Migration failed:', err);
});