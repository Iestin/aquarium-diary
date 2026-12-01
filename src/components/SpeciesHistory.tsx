import { format } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Livestock, LivestockChange } from '@/types';
import { db } from '@/db';
import { buildTimeline, LOG_KIND_INFO, medicalTitle, type TimelineEntry } from '@/timeline';
import { formatLivestockCount } from './LivestockList';
import { PencilIcon } from '@/ui/icons';

interface SpeciesHistoryProps {
  item: Livestock;
  onEdit: () => void;
  /** Opens a medical or death entry for editing. */
  onEditLog: (entry: TimelineEntry) => void;
}

interface HistoryItem {
  key: string;
  date: string;
  icon: string;
  tileClass: string;
  title: string;
  comment?: string;
  /** Set for log entries, which can be tapped to edit. */
  entry?: TimelineEntry;
}

function changeTitle(change: LivestockChange): string {
  const to = formatLivestockCount({ count: change.toCount, countIsEstimate: change.toIsEstimate });
  if (change.fromCount === undefined) return `Added to tank (${to})`;
  const from = formatLivestockCount({ count: change.fromCount, countIsEstimate: change.fromIsEstimate });
  return `Count ${from} → ${to}`;
}

/** A species' count, an Edit button, and everything that has happened to it, newest first. */
export default function SpeciesHistory({ item, onEdit, onEditLog }: SpeciesHistoryProps) {
  const history = useLiveQuery(async () => {
    const sameSpecies = (r: { speciesName?: string }) => r.speciesName?.trim().toLowerCase() === item.name.trim().toLowerCase();
    const [changes, deathEvents, medicalEvents] = await Promise.all([
      db.livestockChanges.where('tankId').equals(item.tankId).filter(sameSpecies).toArray(),
      db.deathEvents.where('tankId').equals(item.tankId).filter(sameSpecies).toArray(),
      db.medicalEvents.where('tankId').equals(item.tankId).filter(sameSpecies).toArray(),
    ]);

    const items: HistoryItem[] = changes.map((c) => ({
      key: `change-${c.id}`,
      date: c.changedAt,
      icon: c.fromCount === undefined ? '➕' : '🔢',
      tileClass: 'bg-teal-100 dark:bg-teal-900/50',
      title: changeTitle(c),
    }));
    // Species added before history was recorded have no "added" entry; use the date it was created.
    if (!changes.some((c) => c.fromCount === undefined)) {
      items.push({ key: 'added', date: item.createdAt, icon: '➕', tileClass: 'bg-teal-100 dark:bg-teal-900/50', title: 'Added to tank' });
    }
    const logs = buildTimeline({ waterParameters: [], waterChanges: [], additiveDoses: [], filterCleanings: [], deathEvents, medicalEvents });
    for (const entry of logs) {
      items.push({
        key: entry.key,
        date: entry.date,
        icon: entry.icon ?? LOG_KIND_INFO[entry.kind].icon,
        tileClass: LOG_KIND_INFO[entry.kind].tileClass,
        // The sheet is already about this species, so titles leave its name out.
        title:
          entry.kind === 'death'
            ? `Died × ${entry.record.count}`
            : entry.kind === 'medical'
              ? medicalTitle({ ...entry.record, speciesName: undefined })
              : entry.title,
        comment: entry.comment,
        entry,
      });
    }
    return items.sort((a, b) => b.date.localeCompare(a.date));
  }, [item.tankId, item.name, item.createdAt]);

  return (
    <div>
      <div className="flex items-center gap-4 rounded-2xl bg-surface-muted p-4">
        <div className="min-w-0 flex-1">
          <p className="text-3xl font-semibold tabular-nums text-ink">{formatLivestockCount(item)}</p>
          <p className="text-sm text-ink-muted">
            {item.countIsEstimate ? 'Estimated · ' : ''}in tank since {format(new Date(item.createdAt), 'd MMM yyyy')}
          </p>
        </div>
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800"
        >
          <PencilIcon className="h-4 w-4" /> Edit
        </button>
      </div>

      <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-ink-muted">History</h3>
      {history === undefined ? (
        <p className="py-4 text-center text-sm text-ink-muted">Loading…</p>
      ) : (
        <ol className="space-y-1">
          {history.map((h) => {
            const body = (
              <>
                <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[17px] ${h.tileClass}`}>{h.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{h.title}</span>
                  {h.comment && <span className="block text-[13px] text-ink-soft">{h.comment}</span>}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-ink-muted">{format(new Date(h.date), 'd MMM yyyy')}</span>
              </>
            );
            return (
              <li key={h.key}>
                {h.entry ? (
                  <button onClick={() => onEditLog(h.entry!)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-surface-muted">
                    {body}
                  </button>
                ) : (
                  <div className="flex items-center gap-3 py-2">{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
