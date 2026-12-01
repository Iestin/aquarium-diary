import type { AdditiveDose, DeathEvent, FilterCleaning, WaterChange, WaterParameter } from './types';
import { WATER_PARAMETER_KEYS } from './types';
import { db } from './db';
import { formatParameter } from './waterParameters';

export const LOG_KINDS = ['waterTest', 'waterChange', 'dose', 'filterCleaning', 'death'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export const LOG_KIND_INFO: Record<LogKind, { label: string; plural: string; badgeClass: string }> = {
  waterTest: { label: 'Water test', plural: 'Tests', badgeClass: 'bg-blue-100 text-blue-800' },
  waterChange: { label: 'Water change', plural: 'Water changes', badgeClass: 'bg-cyan-100 text-cyan-800' },
  dose: { label: 'Dose', plural: 'Doses', badgeClass: 'bg-purple-100 text-purple-800' },
  filterCleaning: { label: 'Filter cleaning', plural: 'Filter', badgeClass: 'bg-amber-100 text-amber-800' },
  death: { label: 'Death', plural: 'Deaths', badgeClass: 'bg-gray-200 text-gray-800' },
};

export interface TimelineEntry {
  key: string;
  kind: LogKind;
  date: string;
  title: string;
  details: string[];
  comment?: string;
  remove: () => Promise<void>;
}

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
      date: p.loggedAt,
      title: 'Water test',
      details: WATER_PARAMETER_KEYS.filter((k) => p[k] !== undefined).map((k) => formatParameter(k, p[k]!)),
      comment: p.comment,
      remove: () => db.waterParameters.delete(p.id!),
    })),
    ...logs.waterChanges.map((c): TimelineEntry => ({
      key: `waterChange-${c.id}`,
      kind: 'waterChange',
      date: c.dateTime,
      title: `${c.percentage}% water change`,
      details: [],
      comment: c.comment,
      remove: () => db.waterChanges.delete(c.id!),
    })),
    ...logs.additiveDoses.map((d): TimelineEntry => ({
      key: `dose-${d.id}`,
      kind: 'dose',
      date: d.dosedAt,
      title: `${d.product}: ${d.amount} ${d.unit}`,
      details: [],
      comment: d.comment,
      remove: () => db.additiveDoses.delete(d.id!),
    })),
    ...logs.filterCleanings.map((f): TimelineEntry => ({
      key: `filterCleaning-${f.id}`,
      kind: 'filterCleaning',
      date: f.cleanedAt,
      title: f.filterName ? `Cleaned ${f.filterName}` : 'Filter cleaned',
      details: [],
      comment: f.comment,
      remove: () => db.filterCleanings.delete(f.id!),
    })),
    ...logs.deathEvents.map((d): TimelineEntry => ({
      key: `death-${d.id}`,
      kind: 'death',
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
