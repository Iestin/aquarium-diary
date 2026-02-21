'use client';

import { Livestock } from '@/types';

interface LivestockListProps {
  livestock: Livestock[];
  onEdit: (item: Livestock) => void;
  onRemove: (item: Livestock) => void;
}

export default function LivestockList({ livestock, onEdit, onRemove }: LivestockListProps) {
  if (livestock.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        No livestock yet. Add your first entry above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {livestock.map((item) => (
        <li
          key={item.id}
          className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{item.name}</span>
            <span className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800">
              {item.count}
            </span>
          </div>
          <div className="ml-4 flex shrink-0 gap-2">
            <button
              onClick={() => onEdit(item)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Edit
            </button>
            <button
              onClick={() => onRemove(item)}
              className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
