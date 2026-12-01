import { Link } from 'react-router-dom';
import type { Tank } from '@/types';

interface TankListProps {
  tanks: Tank[];
  onEdit: (tank: Tank) => void;
  onDelete: (tank: Tank) => void;
}

const WATER_TYPE_COLORS: Record<string, string> = {
  Fresh: 'bg-green-100 dark:bg-green-900/60 text-green-800 dark:text-green-200',
  Brackish: 'bg-yellow-100 dark:bg-yellow-900/60 text-yellow-800 dark:text-yellow-200',
  Salt: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200',
};

export default function TankList({ tanks, onEdit, onDelete }: TankListProps) {
  if (tanks.length === 0) {
    return (
      <p className="text-ink-muted text-center py-8">
        No tanks yet. Add your first tank above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {tanks.map((tank) => (
        <li
          key={tank.id}
          className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 shadow-sm"
        >
          <Link to={`/tanks/${tank.id}`} className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-ink">{tank.name}</span>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                  WATER_TYPE_COLORS[tank.waterType] ?? 'bg-surface-muted text-ink'
                }`}
              >
                {tank.waterType}
              </span>
            </div>
            {tank.description && (
              <p className="mt-1 text-sm text-ink-muted truncate">{tank.description}</p>
            )}
          </Link>
          <div className="ml-4 flex shrink-0 gap-2">
            <button
              onClick={() => onEdit(tank)}
              className="rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-surface-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(tank)}
              className="rounded-md border border-red-300 dark:border-red-800 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
