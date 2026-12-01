import type { AdditiveDose, DeathEvent, FilterCleaning, WaterChange, WaterParameter } from './types';
import { WATER_PARAMETER_KEYS } from './types';
import { db } from './db';
import { formatParameter } from './waterParameters';

export const LOG_KINDS = ['waterTest', 'waterChange', 'dose', 'filterCleaning', 'death'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export const LOG_KIND_INFO: Record<LogKind, { label: string; plural: string; badgeClass: string; dotClass: string }> = {
  waterTest: { label: 'Water test', plural: 'Tests', badgeClass: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200', dotClass: 'bg-blue-500' },
  waterChange: { label: 'Water change', plural: 'Water changes', badgeClass: 'bg-cyan-100 dark:bg-cyan-900/60 text-cyan-800 dark:text-cyan-200', dotClass: 'bg-cyan-500' },
  dose: { label: 'Dose', plural: 'Doses', badgeClass: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200', dotClass: 'bg-purple-500' },
  filterCleaning: { label: 'Filter cleaning', plural: 'Filter', badgeClass: 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200', dotClass: 'bg-amber-500' },
  death: { label: 'Death', plural: 'Deaths', badgeClass: 'bg-surface-muted text-ink', dotClass: 'bg-gray-500' },
};

/** The stored record behind a timeline entry, tagged with its kind so it can be edited. */
export type LogRecord =
  | { kind: 'waterTest'; record: WaterParameter }
  | { kind: 'waterChange'; record: WaterChange }
  | { kind: 'dose'; record: AdditiveDose }
  | { kind: 'filterCleaning'; record: FilterCleaning }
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
  death: db.deathEvents,
} as const;

export async function deleteLog({ kind, record }: LogRecord): Promise<void> {
  if (record.id !== undefined) await TABLE_BY_KIND[kind].delete(record.id);
}

