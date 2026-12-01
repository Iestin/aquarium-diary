import { useState } from 'react';
import { format } from 'date-fns';
import { LOG_KINDS, LOG_KIND_INFO, type LogKind, type TimelineEntry } from '@/timeline';

interface TimelineProps {
  entries: TimelineEntry[];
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

  async function handleDelete(entry: TimelineEntry) {
    if (confirm(`Delete this ${LOG_KIND_INFO[entry.kind].label.toLowerCase()} entry?`)) await entry.remove();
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
        <p className="py-8 text-center text-ink-muted">Nothing logged yet.</p>
      ) : (
        <div className="space-y-5">
          {days.map(({ day, entries: dayEntries }) => (
            <section key={day}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">{day}</h3>
              <ul className="space-y-2">
                {dayEntries.map((entry) => (
                  <li key={entry.key} className="rounded-lg border border-line bg-surface p-3 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${LOG_KIND_INFO[entry.kind].badgeClass}`}>
                            {LOG_KIND_INFO[entry.kind].label}
                          </span>
                          <span className="text-xs text-ink-muted">{format(new Date(entry.date), 'HH:mm')}</span>
                        </div>
                        <p className="mt-1 font-medium text-ink">{entry.title}</p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => onEdit(entry)} className="px-1.5 py-1 text-sm text-ink-muted hover:text-accent">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(entry)} className="px-1.5 py-1 text-sm text-ink-muted hover:text-red-500">
                          Delete
                        </button>
                      </div>
                    </div>
                    {entry.details.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {entry.details.map((d) => (
                          <span key={d} className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-ink-soft">{d}</span>
                        ))}
                      </div>
                    )}
                    {entry.comment && <p className="mt-2 text-sm text-ink-soft">{entry.comment}</p>}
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
