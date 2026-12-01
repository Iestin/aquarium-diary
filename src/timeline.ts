import type { AdditiveDose, DeathEvent, FilterCleaning, MedicalEvent, MedicalType, WaterChange, WaterParameter } from './types';
import { WATER_PARAMETER_KEYS } from './types';
import { db } from './db';
import { formatParameter } from './waterParameters';

export const LOG_KINDS = ['waterTest', 'waterChange', 'dose', 'filterCleaning', 'medical', 'death'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export const LOG_KIND_INFO: Record<LogKind, { label: string; plural: string; badgeClass: string; dotClass: string }> = {
  waterTest: { label: 'Water test', plural: 'Tests', badgeClass: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200', dotClass: 'bg-blue-500' },
  waterChange: { label: 'Water change', plural: 'Water changes', badgeClass: 'bg-cyan-100 dark:bg-cyan-900/60 text-cyan-800 dark:text-cyan-200', dotClass: 'bg-cyan-500' },
  dose: { label: 'Dose', plural: 'Doses', badgeClass: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200', dotClass: 'bg-purple-500' },
  filterCleaning: { label: 'Filter cleaning', plural: 'Filter', badgeClass: 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200', dotClass: 'bg-amber-500' },
  medical: { label: 'Medical', plural: 'Medical', badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200', dotClass: 'bg-rose-500' },
  death: { label: 'Death', plural: 'Deaths', badgeClass: 'bg-surface-muted text-ink', dotClass: 'bg-gray-500' },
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
      title: '', // the badge already says "Water test"; the values are the content
      details: WATER_PARAMETER_KEYS.filter((k) => p[k] !== undefined).map((k) => formatParameter(k, p[k]!)),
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

export async function deleteLog({ kind, record }: LogRecord): Promise<void> {
  if (record.id !== undefined) await TABLE_BY_KIND[kind].delete(record.id);
}

