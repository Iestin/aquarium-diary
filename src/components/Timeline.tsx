import { useState } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import { LOG_KINDS, LOG_KIND_INFO, type LogKind, type TimelineEntry } from '@/timeline';

interface TimelineProps {
  entries: TimelineEntry[];
  /** Called when an entry is tapped; editing (and deleting) happens in the parent's sheet. */
  onEdit: (entry: TimelineEntry) => void;
}

function dayLabel(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEE d MMM yyyy');
}

export default function Timeline({ entries, onEdit }: TimelineProps) {
  const [filter, setFilter] = useState<LogKind | null>(null);

  const visible = filter ? entries.filter((e) => e.kind === filter) : entries;
  const kindsPresent = LOG_KINDS.filter((kind) => entries.some((e) => e.kind === kind));

  // Group consecutive entries by local calendar day.
  const days: { day: string; entries: TimelineEntry[] }[] = [];
  for (const entry of visible) {
    const day = dayLabel(new Date(entry.date));
    if (days.at(-1)?.day === day) days.at(-1)!.entries.push(entry);
    else days.push({ day, entries: [entry] });
  }

  return (
    <div>
      {kindsPresent.length > 1 && (
        // One scrollable row of filters instead of wrapping onto several lines.
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <FilterChip label="All" active={filter === null} onClick={() => setFilter(null)} />
          {kindsPresent.map((kind) => (
            <FilterChip
              key={kind}
              label={`${LOG_KIND_INFO[kind].icon} ${LOG_KIND_INFO[kind].plural}`}
              active={filter === kind}
              onClick={() => setFilter(filter === kind ? null : kind)}
            />
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-12 text-center text-ink-muted">Nothing logged yet. Tap Log to add a water test, dose or anything else.</p>
      ) : (
        <div className="space-y-5">
          {days.map(({ day, entries: dayEntries }) => (
            <section key={day}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">{day}</h3>
              <ul className="space-y-2">
                {dayEntries.map((entry) => (
                  <li key={entry.key}>
                    <button
                      onClick={() => onEdit(entry)}
                      className="flex w-full items-start gap-3 rounded-2xl bg-surface px-3.5 py-3 text-left shadow-card active:scale-[0.99]"
                    >
                      <span
                        aria-hidden
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[17px] ${LOG_KIND_INFO[entry.kind].tileClass}`}
                      >
                        {entry.icon ?? LOG_KIND_INFO[entry.kind].icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{entry.title}</span>
                        {entry.details.length > 0 && (
                          <span className="block text-[13px] text-ink-muted">{entry.details.join(' · ')}</span>
                        )}
                        {entry.comment && <span className="mt-0.5 block text-[13px] text-ink-soft">{entry.comment}</span>}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-ink-muted">{format(new Date(entry.date), 'HH:mm')}</span>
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
      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
        active ? 'bg-cyan-700 text-white' : 'bg-surface text-ink-soft shadow-card'
      }`}
    >
      {label}
    </button>
  );
}
