import type { Livestock } from '@/types';

interface LivestockListProps {
  livestock: Livestock[];
  /** Called when a row is tapped; editing (and removing) happens in the parent's sheet. */
  onEdit: (item: Livestock) => void;
}

export default function LivestockList({ livestock, onEdit }: LivestockListProps) {
  if (livestock.length === 0) {
    return <p className="py-12 text-center text-ink-muted">No livestock yet. Tap Add to record what lives here.</p>;
  }

  const total = livestock.reduce((sum, item) => sum + item.count, 0);
  // One estimated species makes the whole total approximate.
  const totalIsEstimate = livestock.some((item) => item.countIsEstimate);

  return (
    <>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
        {livestock.length} species · {totalIsEstimate ? `about ${total}` : total} total
      </p>
      <ul className="divide-y divide-line overflow-hidden rounded-[18px] bg-surface shadow-card">
        {livestock.map((item) => (
          <li key={item.id}>
            <button onClick={() => onEdit(item)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-surface-muted">
              <span className="min-w-0 flex-1 truncate font-medium text-ink">{item.name}</span>
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-sm font-semibold tabular-nums text-ink" title={item.countIsEstimate ? 'Estimated count' : undefined}>
                {formatLivestockCount(item)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/** "20", or "~20" for an estimated count. */
export function formatLivestockCount({ count, countIsEstimate }: Pick<Livestock, 'count' | 'countIsEstimate'>): string {
  return countIsEstimate ? `~${count}` : String(count);
}

