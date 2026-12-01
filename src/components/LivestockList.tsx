import { Livestock } from '@/types';

interface LivestockListProps {
  livestock: Livestock[];
  onEdit: (item: Livestock) => void;
  onRemove: (item: Livestock) => void;
}

export default function LivestockList({ livestock, onEdit, onRemove }: LivestockListProps) {
  if (livestock.length === 0) {
    return (
      <p className="text-ink-muted text-center py-8">
        No livestock yet. Add your first entry above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {livestock.map((item) => (
        <li
          key={item.id}
          className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="font-medium text-ink">{item.name}</span>
            <span className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
              {item.count}
            </span>
          </div>
          <div className="ml-4 flex shrink-0 gap-2">
            <button
              onClick={() => onEdit(item)}
              className="rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-surface-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
            >
              Edit
            </button>
            <button
              onClick={() => onRemove(item)}
              className="rounded-md border border-red-300 dark:border-red-800 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
