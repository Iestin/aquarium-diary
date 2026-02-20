'use client';

import { format } from 'date-fns';
import { DeathEvent } from '@/types';

interface DeathLogListProps {
  events: DeathEvent[];
}

export default function DeathLogList({ events }: DeathLogListProps) {
  if (events.length === 0) {
    return (
      <p className="py-8 text-center text-gray-500">
        No deaths logged yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {events.map((event) => (
        <li key={event.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-800">
              {event.speciesName ?? 'Unknown'} &times; {event.count}
            </span>
            <span className="text-sm text-gray-500">
              {format(new Date(event.createdAt), 'PPp')}
            </span>
          </div>
          {event.description && (
            <p className="mt-1 text-sm text-gray-600">{event.description}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
