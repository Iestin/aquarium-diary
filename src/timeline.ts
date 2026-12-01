import type { AdditiveDose, DeathEvent, FilterCleaning, MedicalEvent, MedicalType, WaterChange, WaterParameter } from './types';
import { WATER_PARAMETER_KEYS } from './types';
import type { Table } from 'dexie';
import { db } from './db';
import { sameSpecies } from './livestock';
import { formatParameterShort } from './waterParameters';

export const LOG_KINDS = ['waterTest', 'waterChange', 'dose', 'filterCleaning', 'medical', 'death'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

/** `icon` + `tileClass` draw the coloured tile beside each timeline entry and menu item. */
export const LOG_KIND_INFO: Record<LogKind, { label: string; plural: string; icon: string; tileClass: string }> = {
  waterTest: { label: 'Water test', plural: 'Tests', icon: '🧪', tileClass: 'bg-blue-100 dark:bg-blue-900/50' },
  waterChange: { label: 'Water change', plural: 'Water changes', icon: '🌊', tileClass: 'bg-cyan-100 dark:bg-cyan-900/50' },
  dose: { label: 'Dose', plural: 'Doses', icon: '💧', tileClass: 'bg-purple-100 dark:bg-purple-900/50' },
  filterCleaning: { label: 'Filter cleaning', plural: 'Filter', icon: '🧽', tileClass: 'bg-amber-100 dark:bg-amber-900/50' },
  medical: { label: 'Medical', plural: 'Medical', icon: '🩺', tileClass: 'bg-rose-100 dark:bg-rose-900/50' },
  death: { label: 'Death', plural: 'Deaths', icon: '🕊️', tileClass: 'bg-slate-200 dark:bg-slate-700/60' },
};

/** The stored record behind a timeline entry, tagged with its kind so it can be edited. */
export type LogRecord =
  | { kind: 'waterTest'; record: WaterParameter }
  | { kind: 'waterChange'; record: WaterChange }
  | { kind: 'dose'; record: AdditiveDose }
  | { kind: 'filterCleaning'; record: FilterCleaning }
  | { kind: 'medical'; record: MedicalEvent }
  | { kind: 'death'; record: DeathEvent };

export type TimelineEntry = LogRecord & {
  key: string;
  /** Overrides the kind's icon, e.g. a medical entry shows its sub-type's icon. */
  icon?: string;
  date: string;
  title: string;
  details: string[];
  comment?: string;
};

export interface TankLogs {
  waterParameters: WaterParameter[];
  waterChanges: WaterChange[];
  additiveDoses: AdditiveDose[];
  filterCleanings: FilterCleaning[];
  deathEvents: DeathEvent[];
  medicalEvents: MedicalEvent[];
}

export const MEDICAL_TYPE_LABELS: Record<MedicalType, string> = {
  illness: 'Illness',
  injury: 'Injury',
  recovered: 'Recovered',
  pregnant: 'Pregnant',
  birth: 'Gave birth',
  eggs: 'Eggs / spawned',
  molt: 'Molted',
  other: 'Other',
};

export const MEDICAL_TYPE_ICONS: Record<MedicalType, string> = {
  illness: '🦠',
  injury: '🩹',
  recovered: '💚',
  pregnant: '🤰',
  birth: '🐣',
  eggs: '🥚',
  molt: '🦐',
  other: '🩺',
};

/** One-line summary, e.g. "Ich · Neon tetra (3)" or "Guppy gave birth (12)". */
export function medicalTitle({ type, speciesName, condition, count }: MedicalEvent): string {
  const who = speciesName ?? '';
  const n = count ? ` (${count})` : '';
  switch (type) {
    case 'illness':
      return [condition ?? 'Illness', who].filter(Boolean).join(' · ') + n;
    case 'injury':
      return [`Injury${condition ? `: ${condition}` : ''}`, who].filter(Boolean).join(' · ');
    case 'recovered':
      return [`Recovered${condition ? ` from ${condition}` : ''}`, who].filter(Boolean).join(' · ');
    case 'pregnant':
      return who ? `${who} is pregnant` : 'Pregnant';
    case 'birth':
      return `${who ? `${who} gave birth` : 'Gave birth'}${n}`;
    case 'eggs':
      return `${who ? `${who} laid eggs` : 'Eggs laid'}${n}`;
    case 'molt':
      return who ? `${who} molted` : 'Molted';
    case 'other':
      return [condition ?? 'Other', who].filter(Boolean).join(' · ');
  }
}

/** Merges every log type of a tank into one list, newest first. */
export function buildTimeline(logs: TankLogs): TimelineEntry[] {
  const entries: TimelineEntry[] = [
    ...logs.waterParameters.map((p): TimelineEntry => ({
      key: `waterTest-${p.id}`,
      kind: 'waterTest',
      record: p,
      date: p.loggedAt,
      title: 'Water test',
      details: WATER_PARAMETER_KEYS.filter((k) => p[k] !== undefined).map((k) => formatParameterShort(k, p[k]!)),
      comment: p.comment,
    })),
    ...logs.waterChanges.map((c): TimelineEntry => ({
      key: `waterChange-${c.id}`,
      kind: 'waterChange',
      record: c,
      date: c.dateTime,
      title: `${c.percentage}% water change`,
      details: [],
      comment: c.comment,
    })),
    ...logs.additiveDoses.map((d): TimelineEntry => ({
      key: `dose-${d.id}`,
      kind: 'dose',
      record: d,
      date: d.dosedAt,
      title: `${d.product}: ${d.amount} ${d.unit}`,
      details: [],
      comment: d.comment,
    })),
    ...logs.filterCleanings.map((f): TimelineEntry => ({
      key: `filterCleaning-${f.id}`,
      kind: 'filterCleaning',
      record: f,
      date: f.cleanedAt,
      title: f.filterName ? `Cleaned ${f.filterName}` : 'Filter cleaned',
      details: [],
      comment: f.comment,
    })),
    ...logs.medicalEvents.map((m): TimelineEntry => ({
      key: `medical-${m.id}`,
      kind: 'medical',
      record: m,
      date: m.occurredAt,
      title: medicalTitle(m),
      icon: MEDICAL_TYPE_ICONS[m.type],
      details: [],
      comment: m.comment,
    })),
    ...logs.deathEvents.map((d): TimelineEntry => ({
      key: `death-${d.id}`,
      kind: 'death',
      record: d,
      date: d.createdAt,
      title: `${d.speciesName} × ${d.count}`,
      details: [],
      comment: d.description,
    })),
  ];
  // ISO strings sort chronologically as plain strings.
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

const TABLE_BY_KIND = {
  waterTest: db.waterParameters,
  waterChange: db.waterChanges,
  dose: db.additiveDoses,
  filterCleaning: db.filterCleanings,
  medical: db.medicalEvents,
  death: db.deathEvents,
} as const;

/** The table a log kind is stored in, typed loosely so one function can save any kind. */
function tableFor(kind: LogKind): Table<LogRecord['record'], number> {
  return TABLE_BY_KIND[kind] as unknown as Table<LogRecord['record'], number>;
}

/** How a log changes the tank's livestock: deaths subtract, births add. Null if it doesn't. */
export function livestockDelta(log: LogRecord): { speciesName: string; delta: number } | null {
  if (log.kind === 'death') return { speciesName: log.record.speciesName, delta: -log.record.count };
  if (log.kind === 'medical' && log.record.type === 'birth' && log.record.speciesName && log.record.count) {
    return { speciesName: log.record.speciesName, delta: log.record.count };
  }
  return null;
}

/**
 * Updates livestock counts when a log is saved or deleted. `previous` is the entry's old
 * version (editing or deleting) and `next` the new one (adding or editing). The two are netted
 * per species first, so editing just the notes of an old death changes nothing. Counts never go
 * below 0. Only a birth may add a species that isn't in the tank, so undoing a death never
 * brings back a species you removed. Must run inside a transaction that includes db.livestock.
 */
async function applyLivestockChanges(tankId: number, previous?: LogRecord, next?: LogRecord): Promise<void> {
  const net: { name: string; delta: number; fromBirth: boolean }[] = [];
  const add = (log: LogRecord | undefined, sign: 1 | -1) => {
    const change = log && livestockDelta(log);
    if (!change) return;
    let entry = net.find((n) => sameSpecies(n.name, change.speciesName));
    if (!entry) net.push((entry = { name: change.speciesName.trim(), delta: 0, fromBirth: false }));
    entry.delta += change.delta * sign;
    if (sign === 1 && change.delta > 0) entry.fromBirth = true;
  };
  add(previous, -1);
  add(next, 1);

  for (const { name, delta, fromBirth } of net) {
    if (delta === 0) continue;
    const existing = await db.livestock.where('tankId').equals(tankId).filter((item) => sameSpecies(item.name, name)).first();
    if (existing?.id !== undefined) {
      await db.livestock.update(existing.id, { count: Math.max(0, existing.count + delta) });
    } else if (delta > 0 && fromBirth) {
      await db.livestock.add({ tankId, name, count: delta, createdAt: new Date().toISOString() });
    }
  }
}

/** Adds a log, or replaces `previous` when editing, and keeps livestock counts in step (deaths subtract, births add). */
export async function saveLog(log: LogRecord, previous?: LogRecord): Promise<void> {
  const table = tableFor(log.kind);
  await db.transaction('rw', table, db.livestock, async () => {
    await applyLivestockChanges(log.record.tankId, previous, log);
    const id = previous?.record.id;
    // put() replaces the whole record, which also drops fields that were cleared.
    if (id !== undefined) await table.put({ ...log.record, id });
    else await table.add(log.record);
  });
}

/** Deletes a log and undoes its effect on livestock counts. */
export async function deleteLog(log: LogRecord): Promise<void> {
  const id = log.record.id;
  if (id === undefined) return;
  await db.transaction('rw', tableFor(log.kind), db.livestock, async () => {
    await applyLivestockChanges(log.record.tankId, log, undefined);
    await tableFor(log.kind).delete(id);
  });
}
