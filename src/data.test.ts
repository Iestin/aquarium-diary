import { beforeEach, describe, expect, it } from 'vitest';
import { db, deleteTank, DuplicateNameError, exportBackup, getTankSummaries, importBackup, saveLivestock, saveTank } from './db';
import { deleteLog, saveLog, type LogRecord } from './timeline';

const TANK = 1;

async function countOf(name: string): Promise<number | undefined> {
  const all = await db.livestock.where('tankId').equals(TANK).toArray();
  return all.find((item) => item.name === name)?.count;
}

function death(speciesName: string, count: number, id?: number): LogRecord {
  return { kind: 'death', record: { id, tankId: TANK, speciesName, count, createdAt: '2026-12-01T10:00:00.000Z' } };
}

function birth(speciesName: string, count: number, id?: number): LogRecord {
  return { kind: 'medical', record: { id, tankId: TANK, type: 'birth', speciesName, count, occurredAt: '2026-12-01T10:00:00.000Z' } };
}

/** Saves a log and returns it with the id it was stored under, like an entry read back from the timeline. */
async function saved(log: LogRecord): Promise<LogRecord> {
  await saveLog(log);
  const table = log.kind === 'death' ? db.deathEvents : db.medicalEvents;
  const id = (await table.orderBy('id').last())!.id;
  return { ...log, record: { ...log.record, id } } as LogRecord;
}

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()));
  await db.tanks.add({ id: TANK, name: 'Living room', waterType: 'Fresh' });
});

describe('tanks', () => {
  it('rejects a second tank with the same name', async () => {
    await expect(saveTank({ name: 'Living room', waterType: 'Salt' })).rejects.toBeInstanceOf(DuplicateNameError);
  });

  it('lets a tank keep its own name when edited', async () => {
    await saveTank({ name: 'Living room', waterType: 'Salt' }, TANK);
    expect((await db.tanks.get(TANK))?.waterType).toBe('Salt');
  });

  it('deletes a tank together with everything logged for it', async () => {
    await saveLivestock(TANK, { name: 'Neon tetra', count: 10, countIsEstimate: false });
    await saveLog(death('Neon tetra', 1));
    await db.waterParameters.add({ tankId: TANK, loggedAt: '2026-12-01T10:00:00.000Z', ph: 7 });
    await db.tanks.add({ id: 2, name: 'Other', waterType: 'Fresh' });
    await db.waterChanges.add({ tankId: 2, percentage: 30, dateTime: '2026-12-01T10:00:00.000Z' });

    await deleteTank(TANK);

    for (const table of db.tables) {
      if (table.name !== 'tanks') expect(await table.where('tankId').equals(TANK).count(), table.name).toBe(0);
    }
    expect(await db.waterChanges.count()).toBe(1); // the other tank is untouched
  });

  it('summarises the latest test and water change per tank', async () => {
    await db.waterParameters.bulkAdd([
      { tankId: TANK, loggedAt: '2026-11-01T10:00:00.000Z', nitrate: 30 },
      { tankId: TANK, loggedAt: '2026-11-20T10:00:00.000Z', nitrate: 10 },
      { tankId: 2, loggedAt: '2026-11-25T10:00:00.000Z', nitrate: 99 },
    ]);
    await db.waterChanges.add({ tankId: TANK, percentage: 25, dateTime: '2026-11-10T10:00:00.000Z' });

    const summary = (await getTankSummaries([TANK])).get(TANK);

    expect(summary?.latestTest?.nitrate).toBe(10);
    expect(summary?.latestWaterChange?.percentage).toBe(25);
  });
});

describe('livestock', () => {
  it('treats names that differ only by case as the same species', async () => {
    await saveLivestock(TANK, { name: 'Guppy', count: 5, countIsEstimate: false });
    await expect(saveLivestock(TANK, { name: ' guppy', count: 2, countIsEstimate: false })).rejects.toBeInstanceOf(DuplicateNameError);
  });

  it('records the starting count and later manual changes', async () => {
    await saveLivestock(TANK, { name: 'Ramshorn snail', count: 10, countIsEstimate: false });
    const id = (await db.livestock.toArray())[0].id!;
    await saveLivestock(TANK, { name: 'Ramshorn snail', count: 30, countIsEstimate: true }, id);
    await saveLivestock(TANK, { name: 'Ramshorn snail', count: 30, countIsEstimate: true }, id); // nothing changed

    const changes = await db.livestockChanges.orderBy('id').toArray();
    expect(changes).toHaveLength(2);
    expect(changes[0]).toMatchObject({ toCount: 10, toIsEstimate: false });
    expect(changes[0].fromCount).toBeUndefined();
    expect(changes[1]).toMatchObject({ fromCount: 10, fromIsEstimate: false, toCount: 30, toIsEstimate: true });
  });

  it('renames the species in its past entries so its history stays attached', async () => {
    await saveLivestock(TANK, { name: 'Neon', count: 10, countIsEstimate: false });
    const id = (await db.livestock.toArray())[0].id!;
    await saveLog(death('neon', 1));
    await saveLog({ kind: 'medical', record: { tankId: TANK, type: 'illness', speciesName: 'Neon', condition: 'Ich', occurredAt: '2026-12-01T10:00:00.000Z' } });

    await saveLivestock(TANK, { name: 'Neon tetra', count: 9, countIsEstimate: false }, id);

    expect((await db.deathEvents.toArray())[0].speciesName).toBe('Neon tetra');
    expect((await db.medicalEvents.toArray())[0].speciesName).toBe('Neon tetra');
    expect((await db.livestockChanges.toArray()).every((c) => c.speciesName === 'Neon tetra')).toBe(true);
  });
});

describe('automatic livestock counts', () => {
  beforeEach(() => saveLivestock(TANK, { name: 'Neon tetra', count: 10, countIsEstimate: false }));

  it('subtracts deaths, matching the species name loosely', async () => {
    await saveLog(death('neon TETRA ', 2));
    expect(await countOf('Neon tetra')).toBe(8);
  });

  it('applies only the difference when a death is edited', async () => {
    const first = await saved(death('Neon tetra', 2));
    await saveLog(death('Neon tetra', 3), first);
    expect(await countOf('Neon tetra')).toBe(7);
    expect(await db.deathEvents.count()).toBe(1);
  });

  it('gives the fish back when a death is deleted', async () => {
    await deleteLog(await saved(death('Neon tetra', 2)));
    expect(await countOf('Neon tetra')).toBe(10);
  });

  it('never drops a count below zero', async () => {
    await saveLog(death('Neon tetra', 50));
    expect(await countOf('Neon tetra')).toBe(0);
  });

  it('adds births, creating the species if it is new to the tank', async () => {
    const first = await saved(birth('Guppy', 12));
    expect(await countOf('Guppy')).toBe(12);
    await saveLog(birth('Guppy', 15), first);
    expect(await countOf('Guppy')).toBe(15);
  });

  it('removes the babies again when a birth is turned into another kind of entry', async () => {
    const first = await saved(birth('Guppy', 12));
    await saveLog({ kind: 'medical', record: { tankId: TANK, type: 'pregnant', speciesName: 'Guppy', occurredAt: '2026-12-01T10:00:00.000Z' } }, first);
    expect(await countOf('Guppy')).toBe(0);
  });

  it('does not bring back a removed species when its old death is edited or deleted', async () => {
    const old = await saved(death('Neon tetra', 2));
    await db.livestock.where('tankId').equals(TANK).delete();

    await saveLog({ ...old, record: { ...old.record, description: 'note' } } as LogRecord, old);
    expect(await db.livestock.count()).toBe(0);
    await deleteLog(old);
    expect(await db.livestock.count()).toBe(0);
  });

  it('leaves counts alone for entries that are not deaths or births', async () => {
    await saveLog({ kind: 'medical', record: { tankId: TANK, type: 'illness', speciesName: 'Neon tetra', condition: 'Ich', count: 3, occurredAt: '2026-12-01T10:00:00.000Z' } });
    await saveLog({ kind: 'waterChange', record: { tankId: TANK, percentage: 30, dateTime: '2026-12-01T10:00:00.000Z' } });
    expect(await countOf('Neon tetra')).toBe(10);
  });
});

describe('backup', () => {
  it('restores exactly what was exported', async () => {
    await saveLivestock(TANK, { name: 'Neon tetra', count: 10, countIsEstimate: true });
    await saveLog(death('Neon tetra', 1));
    await saveLog(birth('Guppy', 4));
    await db.additiveDoses.add({ tankId: TANK, product: 'Prime', amount: 5, unit: 'ml', dosedAt: '2026-12-01T10:00:00.000Z' });
    await db.filterCleanings.add({ tankId: TANK, cleanedAt: '2026-12-01T10:00:00.000Z' });
    const backup = await exportBackup();

    await Promise.all(db.tables.map((table) => table.clear()));
    await importBackup(JSON.parse(JSON.stringify(backup)));

    expect({ ...(await exportBackup()), exportedAt: '' }).toEqual({ ...backup, exportedAt: '' });
  });

  it('imports a backup from the first version, which lacks the newer tables', async () => {
    await importBackup({
      format: 'aquarium-diary',
      version: 1,
      tanks: [{ id: 7, name: 'Old tank', waterType: 'Fresh' }],
      livestock: [{ id: 1, tankId: 7, name: 'Cory', count: 6, createdAt: '2026-02-01T10:00:00.000Z' }],
      waterParameters: [],
      deathEvents: [],
      waterChanges: [],
    });
    expect((await db.tanks.toArray()).map((t) => t.name)).toEqual(['Old tank']);
    expect(await db.medicalEvents.count()).toBe(0);
  });

  it('refuses other files and keeps the existing data', async () => {
    await expect(importBackup({ hello: 'world' })).rejects.toThrow('not an Aquarium Diary backup');
    await expect(importBackup({ format: 'aquarium-diary', version: 999 })).rejects.toThrow();
    expect(await db.tanks.count()).toBe(1);
  });
});
