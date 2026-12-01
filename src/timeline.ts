import type { AdditiveDose, DeathEvent, FilterCleaning, WaterChange, WaterParameter } from './types';
import { WATER_PARAMETER_KEYS } from './types';
import { db } from './db';
import { formatParameter } from './waterParameters';

export const LOG_KINDS = ['waterTest', 'waterChange', 'dose', 'filterCleaning', 'death'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export const LOG_KIND_INFO: Record<LogKind, { label: string; plural: string; badgeClass: string }> = {
  waterTest: { label: 'Water test', plural: 'Tests', badgeClass: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200' },
  waterChange: { label: 'Water change', plural: 'Water changes', badgeClass: 'bg-cyan-100 dark:bg-cyan-900/60 text-cyan-800 dark:text-cyan-200' },
  dose: { label: 'Dose', plural: 'Doses', badgeClass: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200' },
  filterCleaning: { label: 'Filter cleaning', plural: 'Filter', badgeClass: 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200' },
  death: { label: 'Death', plural: 'Deaths', badgeClass: 'bg-surface-muted text-ink' },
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
  remove: () => Promise<void>;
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
      title: 'Water test',
      details: WATER_PARAMETER_KEYS.filter((k) => p[k] !== undefined).map((k) => formatParameter(k, p[k]!)),
      comment: p.comment,
      remove: () => db.waterParameters.delete(p.id!),
    })),
    ...logs.waterChanges.map((c): TimelineEntry => ({
      key: `waterChange-${c.id}`,
      kind: 'waterChange',
      record: c,
      date: c.dateTime,
      title: `${c.percentage}% water change`,
      details: [],
      comment: c.comment,
      remove: () => db.waterChanges.delete(c.id!),
    })),
    ...logs.additiveDoses.map((d): TimelineEntry => ({
      key: `dose-${d.id}`,
      kind: 'dose',
      record: d,
      date: d.dosedAt,
      title: `${d.product}: ${d.amount} ${d.unit}`,
      details: [],
      comment: d.comment,
      remove: () => db.additiveDoses.delete(d.id!),
    })),
    ...logs.filterCleanings.map((f): TimelineEntry => ({
      key: `filterCleaning-${f.id}`,
      kind: 'filterCleaning',
      record: f,
      date: f.cleanedAt,
      title: f.filterName ? `Cleaned ${f.filterName}` : 'Filter cleaned',
      details: [],
      comment: f.comment,
      remove: () => db.filterCleanings.delete(f.id!),
    })),
    ...logs.deathEvents.map((d): TimelineEntry => ({
      key: `death-${d.id}`,
      kind: 'death',
      record: d,
      date: d.createdAt,
      title: `${d.speciesName} × ${d.count}`,
      details: [],
      comment: d.description,
      remove: () => db.deathEvents.delete(d.id!),
    })),
  ];
  // ISO strings sort chronologically as plain strings.
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}
