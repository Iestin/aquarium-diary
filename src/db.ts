import Dexie, { type Table } from 'dexie';
import {
  WATER_PARAMETER_KEYS,
  type AdditiveDose,
  type DeathEvent,
  type FilterCleaning,
  type LivestockChange,
  type MedicalEvent,
  type Livestock,
  type Tank,
  type WaterChange,
  type WaterParameter,
} from './types';

class AquariumDatabase extends Dexie {
  tanks!: Table<Tank, number>;
  livestock!: Table<Livestock, number>;
  waterParameters!: Table<WaterParameter, number>;
  deathEvents!: Table<DeathEvent, number>;
  waterChanges!: Table<WaterChange, number>;
  additiveDoses!: Table<AdditiveDose, number>;
  filterCleanings!: Table<FilterCleaning, number>;
  medicalEvents!: Table<MedicalEvent, number>;
  livestockChanges!: Table<LivestockChange, number>;

  constructor() {
    super('aquarium-diary');
    // Only indexed fields are listed here; Dexie stores every other field as-is.
    // `&` marks a unique index, `++` an auto-incrementing primary key.
    this.version(1).stores({
      tanks: '++id, &name',
      livestock: '++id, tankId, &[tankId+name]',
      waterParameters: '++id, tankId, loggedAt',
      deathEvents: '++id, tankId, createdAt',
      waterChanges: '++id, tankId, dateTime',
    });
    // Version 2 only adds tables; existing data is untouched.
    this.version(2).stores({
      additiveDoses: '++id, tankId, dosedAt',
      filterCleanings: '++id, tankId, cleanedAt',
    });
    // Version 3 adds [tankId+date] indexes so "latest entry for a tank" is a direct lookup.
    this.version(3).stores({
      waterParameters: '++id, tankId, loggedAt, [tankId+loggedAt]',
      waterChanges: '++id, tankId, dateTime, [tankId+dateTime]',
    });
    this.version(4).stores({
      medicalEvents: '++id, tankId, occurredAt',
    });
    this.version(5).stores({
      livestockChanges: '++id, tankId, changedAt',
    });
  }
}

export const db = new AquariumDatabase();

const TANK_CHILD_TABLES = [
  db.livestock,
  db.waterParameters,
  db.deathEvents,
  db.waterChanges,
  db.additiveDoses,
  db.filterCleanings,
  db.medicalEvents,
  db.livestockChanges,
];

/** A date as a `datetime-local` input value in local time, e.g. "2026-12-01T09:30". */
export function toLocalInputValue(date: Date | string): string {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function nowLocalInputValue(): string {
  return toLocalInputValue(new Date());
}

/** Turns a `datetime-local` input value (local time, no zone) into an ISO string. */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString();
}

export class DuplicateNameError extends Error {}

// Duplicates are checked before writing rather than caught from the unique index:
// Dexie 4.4's live queries crash when a write fails on a unique constraint.

/** Adds a tank, or updates it when `id` is given. Throws DuplicateNameError if the name is taken. */
export async function saveTank(data: Omit<Tank, 'id'>, id?: number): Promise<void> {
  await db.transaction('rw', db.tanks, async () => {
    const existing = await db.tanks.where('name').equals(data.name).first();
    if (existing && existing.id !== id) throw new DuplicateNameError();
    if (id === undefined) await db.tanks.add(data);
    else await db.tanks.update(id, data);
  });
}

/**
 * Adds livestock to a tank, or updates it when `id` is given, and records the count change for
 * the species' history. Renaming also renames the species in its past log entries so its
 * history stays attached. Throws DuplicateNameError if the tank already has that name.
 */
export async function saveLivestock(
  tankId: number,
  data: { name: string; count: number; countIsEstimate: boolean },
  id?: number,
): Promise<void> {
  const tables = [db.livestock, db.livestockChanges, db.deathEvents, db.medicalEvents];
  await db.transaction('rw', tables, async () => {
    const duplicate = await db.livestock.where({ tankId, name: data.name }).first();
    if (duplicate && duplicate.id !== id) throw new DuplicateNameError();
    const changedAt = new Date().toISOString();

    if (id === undefined) {
      await db.livestock.add({ ...data, tankId, createdAt: changedAt });
      await db.livestockChanges.add({ tankId, speciesName: data.name, changedAt, toCount: data.count, toIsEstimate: data.countIsEstimate });
      return;
    }

    const before = await db.livestock.get(id);
    if (!before) return;
    await db.livestock.update(id, data);

    if (before.name !== data.name) {
      const rename = { speciesName: data.name };
      const isOldName = (r: { speciesName?: string }) => r.speciesName === before.name;
      await db.deathEvents.where('tankId').equals(tankId).filter(isOldName).modify(rename);
      await db.medicalEvents.where('tankId').equals(tankId).filter(isOldName).modify(rename);
      await db.livestockChanges.where('tankId').equals(tankId).filter(isOldName).modify(rename);
    }
    const wasEstimate = before.countIsEstimate ?? false;
    if (before.count !== data.count || wasEstimate !== data.countIsEstimate) {
      await db.livestockChanges.add({
        tankId,
        speciesName: data.name,
        changedAt,
        fromCount: before.count,
        fromIsEstimate: wasEstimate,
        toCount: data.count,
        toIsEstimate: data.countIsEstimate,
      });
    }
  });
}

// ---- Livestock counts from logs ------------------------------------------

/** How a log changes the tank's livestock: deaths subtract, births add. Null if it doesn't. */
export function livestockChange(kind: string, record: unknown): { speciesName: string; delta: number } | null {
  if (kind === 'death') {
    const death = record as DeathEvent;
    return { speciesName: death.speciesName, delta: -death.count };
  }
  if (kind === 'medical') {
    const event = record as MedicalEvent;
    if (event.type === 'birth' && event.speciesName && event.count) {
      return { speciesName: event.speciesName, delta: event.count };
    }
  }
  return null;
}

/**
 * Updates livestock counts when a log is saved or deleted. `previous` is the entry's old
 * version (editing or deleting) and `next` the new one (adding or editing). The two are netted
 * per species first, so editing just the notes of an old death changes nothing. Names match
 * ignoring case; counts never go below 0. Only a birth may add a species that isn't in the
 * tank, so undoing a death never brings back a species you removed.
 * Call inside a transaction that includes db.livestock.
 */
export async function applyLivestockChanges(
  tankId: number,
  previous?: { kind: string; record: unknown },
  next?: { kind: string; record: unknown },
): Promise<void> {
  const net = new Map<string, { name: string; delta: number; fromBirth: boolean }>();
  const add = (log: { kind: string; record: unknown } | undefined, sign: 1 | -1) => {
    const change = log && livestockChange(log.kind, log.record);
    if (!change) return;
    const name = change.speciesName.trim();
    const entry = net.get(name.toLowerCase()) ?? { name, delta: 0, fromBirth: false };
    entry.delta += change.delta * sign;
    if (sign === 1 && change.delta > 0) entry.fromBirth = true;
    net.set(name.toLowerCase(), entry);
  };
  add(previous, -1);
  add(next, 1);

  for (const [wanted, { name, delta, fromBirth }] of net) {
    if (delta === 0) continue;
    const existing = await db.livestock
      .where('tankId')
      .equals(tankId)
      .filter((item) => item.name.trim().toLowerCase() === wanted)
      .first();
    if (existing?.id !== undefined) {
      await db.livestock.update(existing.id, { count: Math.max(0, existing.count + delta) });
    } else if (delta > 0 && fromBirth) {
      await db.livestock.add({ tankId, name, count: delta, createdAt: new Date().toISOString() });
    }
  }
}

export async function deleteTank(tankId: number): Promise<void> {
  await db.transaction('rw', [db.tanks, ...TANK_CHILD_TABLES], async () => {
    await Promise.all(TANK_CHILD_TABLES.map((table) => table.where('tankId').equals(tankId).delete()));
    await db.tanks.delete(tankId);
  });
}

/** Converts form strings to numbers, dropping fields left blank. */
export function parseWaterParameterFields(
  fields: Record<string, string>,
): Partial<Record<(typeof WATER_PARAMETER_KEYS)[number], number>> {
  const parsed: Partial<Record<(typeof WATER_PARAMETER_KEYS)[number], number>> = {};
  for (const key of WATER_PARAMETER_KEYS) {
    const raw = fields[key]?.trim();
    if (raw) parsed[key] = Number(raw);
  }
  return parsed;
}

// ---- Backup -------------------------------------------------------------

const BACKUP_FORMAT_VERSION = 4;
/** Older backups simply lack the tables added since; they import as empty. */
const READABLE_BACKUP_VERSIONS = [1, 2, 3, 4];

export interface Backup {
  format: 'aquarium-diary';
  version: number;
  exportedAt: string;
  tanks: Tank[];
  livestock: Livestock[];
  waterParameters: WaterParameter[];
  deathEvents: DeathEvent[];
  waterChanges: WaterChange[];
  additiveDoses: AdditiveDose[];
  filterCleanings: FilterCleaning[];
  medicalEvents: MedicalEvent[];
  livestockChanges: LivestockChange[];
}

export async function exportBackup(): Promise<Backup> {
  return db.transaction('r', [db.tanks, ...TANK_CHILD_TABLES], async () => ({
    format: 'aquarium-diary',
    version: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    tanks: await db.tanks.toArray(),
    livestock: await db.livestock.toArray(),
    waterParameters: await db.waterParameters.toArray(),
    deathEvents: await db.deathEvents.toArray(),
    waterChanges: await db.waterChanges.toArray(),
    additiveDoses: await db.additiveDoses.toArray(),
    filterCleanings: await db.filterCleanings.toArray(),
    medicalEvents: await db.medicalEvents.toArray(),
    livestockChanges: await db.livestockChanges.toArray(),
  }));
}

/** Replaces everything in the database with the backup's contents. */
export async function importBackup(data: unknown): Promise<void> {
  const backup = data as Partial<Backup>;
  if (backup?.format !== 'aquarium-diary' || !READABLE_BACKUP_VERSIONS.includes(backup.version ?? -1)) {
    throw new Error('This file is not an Aquarium Diary backup.');
  }
  await db.transaction('rw', [db.tanks, ...TANK_CHILD_TABLES], async () => {
    await Promise.all([db.tanks, ...TANK_CHILD_TABLES].map((table) => table.clear()));
    await db.tanks.bulkAdd(backup.tanks ?? []);
    await db.livestock.bulkAdd(backup.livestock ?? []);
    await db.waterParameters.bulkAdd(backup.waterParameters ?? []);
    await db.deathEvents.bulkAdd(backup.deathEvents ?? []);
    await db.waterChanges.bulkAdd(backup.waterChanges ?? []);
    await db.additiveDoses.bulkAdd(backup.additiveDoses ?? []);
    await db.filterCleanings.bulkAdd(backup.filterCleanings ?? []);
    await db.medicalEvents.bulkAdd(backup.medicalEvents ?? []);
    await db.livestockChanges.bulkAdd(backup.livestockChanges ?? []);
  });
}

// ---- Summaries -----------------------------------------------------------

export interface TankSummary {
  latestTest?: WaterParameter;
  latestWaterChange?: WaterChange;
}

/** Latest water test and water change for each tank, keyed by tank id. */
export async function getTankSummaries(tankIds: number[]): Promise<Map<number, TankSummary>> {
  const summaries = await Promise.all(
    tankIds.map(async (tankId) => {
      const [latestTest, latestWaterChange] = await Promise.all([
        db.waterParameters.where('[tankId+loggedAt]').between([tankId, Dexie.minKey], [tankId, Dexie.maxKey]).last(),
        db.waterChanges.where('[tankId+dateTime]').between([tankId, Dexie.minKey], [tankId, Dexie.maxKey]).last(),
      ]);
      return [tankId, { latestTest, latestWaterChange }] as const;
    }),
  );
  return new Map(summaries);
}

