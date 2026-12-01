import { useState } from 'react';
import { format } from 'date-fns';
import { LOG_KINDS, LOG_KIND_INFO, type LogKind, type TimelineEntry } from '@/timeline';

interface TimelineProps {
  entries: TimelineEntry[];
  /** Called when an entry is tapped; editing (and deleting) happens in the parent's sheet. */
  onEdit: (entry: TimelineEntry) => void;
}

export default function Timeline({ entries, onEdit }: TimelineProps) {
  const [filter, setFilter] = useState<LogKind | null>(null);

  const visible = filter ? entries.filter((e) => e.kind === filter) : entries;
  const countByKind = (kind: LogKind) => entries.filter((e) => e.kind === kind).length;

  // Group consecutive entries by local calendar day.
  const days: { day: string; entries: TimelineEntry[] }[] = [];
  for (const entry of visible) {
    const day = format(new Date(entry.date), 'EEE d MMM yyyy');
    if (days.at(-1)?.day === day) days.at(-1)!.entries.push(entry);
    else days.push({ day, entries: [entry] });
  }


  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <FilterChip label={`All (${entries.length})`} active={filter === null} onClick={() => setFilter(null)} />
        {LOG_KINDS.map((kind) => (
          <FilterChip
            key={kind}
            label={`${LOG_KIND_INFO[kind].plural} (${countByKind(kind)})`}
            active={filter === kind}
            onClick={() => setFilter(filter === kind ? null : kind)}
          />
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-12 text-center text-ink-muted">Nothing logged yet. Tap Log to add a water test, dose or anything else.</p>
      ) : (
        <div className="space-y-5">
          {days.map(({ day, entries: dayEntries }) => (
            <section key={day}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">{day}</h3>
              <ul className="space-y-2">
                {dayEntries.map((entry) => (
                  <li key={entry.key}>
                    <button
                      onClick={() => onEdit(entry)}
                      className="block w-full rounded-xl border border-line bg-surface p-3 text-left shadow-sm active:bg-surface-muted"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${LOG_KIND_INFO[entry.kind].badgeClass}`}>
                          {LOG_KIND_INFO[entry.kind].label}
                        </span>
                        <span className="text-xs text-ink-muted">{format(new Date(entry.date), 'HH:mm')}</span>
                      </div>
                      {entry.title && <p className="mt-1.5 font-medium text-ink">{entry.title}</p>}
                      {entry.details.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {entry.details.map((d) => (
                            <span key={d} className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-ink-soft">{d}</span>
                          ))}
                        </div>
                      )}
                      {entry.comment && <p className="mt-2 text-sm text-ink-soft">{entry.comment}</p>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium ${
        active ? 'border-accent bg-blue-600 text-white' : 'border-line-strong bg-surface text-ink-soft'
      }`}
    >
      {label}
    </button>
  );
}
