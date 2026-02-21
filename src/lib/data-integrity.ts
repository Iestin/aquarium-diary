import { initDatabase } from './database';

export async function verifyDataIntegrity() {
  try {
    const db = await initDatabase();
    
    // Check if all required tables exist
    const tables = ['tanks', 'parameters', 'livestock', 'logs'];
    for (const table of tables) {
      const result = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name='${table}'`);
      if (result.values.length === 0) {
        console.warn(`Table ${table} not found`);
        return false;
      }
    }
    
    console.log('Data integrity check passed');
    return true;
  } catch (error) {
    console.error('Data integrity check failed:', error);
    return false;
  }
}