import { initDatabase } from './database';

export async function getAllTanks() {
  const db = await initDatabase();
  const result = await db.query('SELECT * FROM tanks ORDER BY created_at DESC');
  return result.values;
}

export async function createTank(tankData: any) {
  const db = await initDatabase();
  const result = await db.run(
    'INSERT INTO tanks (name, capacity, created_at) VALUES (?, ?, ?)',
    [tankData.name, tankData.capacity, new Date().toISOString()]
  );
  return result;
}

export async function updateTank(id: number, tankData: any) {
  const db = await initDatabase();
  const result = await db.run(
    'UPDATE tanks SET name = ?, capacity = ?, updated_at = ? WHERE id = ?',
    [tankData.name, tankData.capacity, new Date().toISOString(), id]
  );
  return result;
}

export async function deleteTank(id: number) {
  const db = await initDatabase();
  const result = await db.run('DELETE FROM tanks WHERE id = ?', [id]);
  return result;
}

export async function getTankById(id: number) {
  const db = await initDatabase();
  const result = await db.query('SELECT * FROM tanks WHERE id = ?', [id]);
  return result.values[0];
}

export async function getAllParameters() {
  const db = await initDatabase();
  const result = await db.query('SELECT * FROM parameters ORDER BY recorded_at DESC');
  return result.values;
}

export async function createParameter(parameterData: any) {
  const db = await initDatabase();
  const result = await db.run(
    'INSERT INTO parameters (tank_id, parameter_name, value, unit, recorded_at) VALUES (?, ?, ?, ?, ?)',
    [parameterData.tank_id, parameterData.parameter_name, parameterData.value, parameterData.unit, new Date().toISOString()]
  );
  return result;
}

export async function getAllLivestock() {
  const db = await initDatabase();
  const result = await db.query('SELECT * FROM livestock ORDER BY created_at DESC');
  return result.values;
}

export async function createLivestock(livestockData: any) {
  const db = await initDatabase();
  const result = await db.run(
    'INSERT INTO livestock (tank_id, species, count, created_at) VALUES (?, ?, ?, ?)',
    [livestockData.tank_id, livestockData.species, livestockData.count, new Date().toISOString()]
  );
  return result;
}

export async function getAllLogs() {
  const db = await initDatabase();
  const result = await db.query('SELECT * FROM logs ORDER BY created_at DESC');
  return result.values;
}

export async function createLog(logData: any) {
  const db = await initDatabase();
  const result = await db.run(
    'INSERT INTO logs (tank_id, action, description, created_at) VALUES (?, ?, ?, ?)',
    [logData.tank_id, logData.action, logData.description, new Date().toISOString()]
  );
  return result;
}