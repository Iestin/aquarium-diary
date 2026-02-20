'use client';

import Link from 'next/link';
import { Tank } from '@/types';

interface TankListProps {
  tanks: Tank[];
  onEdit: (tank: Tank) => void;
  onDelete: (tank: Tank) => void;
}

const WATER_TYPE_COLORS: Record<string, string> = {
  Fresh: 'bg-green-100 text-green-800',
  Brackish: 'bg-yellow-100 text-yellow-800',
  Salt: 'bg-blue-100 text-blue-800',
};

export default function TankList({ tanks, onEdit, onDelete }: TankListProps) {
  if (tanks.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        No tanks yet. Add your first tank above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {tanks.map((tank) => (
        <li
          key={tank.id}
          className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
        >
          <Link href={`/tanks/${tank.id}`} className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900">{tank.name}</span>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                  WATER_TYPE_COLORS[tank.waterType] ?? 'bg-gray-100 text-gray-800'
                }`}
              >
                {tank.waterType}
              </span>
            </div>
            {tank.description && (
              <p className="mt-1 text-sm text-gray-500 truncate">{tank.description}</p>
            )}
          </Link>
          <div className="ml-4 flex shrink-0 gap-2">
            <button
              onClick={() => onEdit(tank)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(tank)}
              className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
