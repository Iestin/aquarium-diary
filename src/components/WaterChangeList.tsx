'use client';

import { format } from 'date-fns';
import { WaterChange } from '@/types/waterChange';
import Link from 'next/link';

interface WaterChangeListProps {
  entries: WaterChange[];
}

export default function WaterChangeList({ entries }: WaterChangeListProps) {
  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-gray-500">
        No water changes logged yet. Add your first entry above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">
              {format(new Date(entry.dateTime), 'PPp')}
            </span>
            <Link
              href={`/tanks/${entry.tankId}/water-changes/${entry.id}`}
              className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-2 py-1 text-sm font-medium text-white"
            >
              View Details
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              key="percentage"
              className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800"
            >
              Percentage: {entry.percentage}%
            </span>
          </div>

          {entry.comment && (
            <p className="mt-2 text-sm text-gray-600">{entry.comment}</p>
          )}
        </li>
      ))}
    </ul>
  );
}