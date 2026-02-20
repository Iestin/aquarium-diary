'use client';

import { format } from 'date-fns';
import { WaterParameter } from '@/types';

const PARAM_LABELS: Record<string, string> = {
  ph: 'pH',
  ammonia: 'Ammonia',
  nitrite: 'Nitrite',
  nitrate: 'Nitrate',
  gh: 'GH',
  kh: 'KH',
  temperature: 'Temp',
  salinity: 'Salinity',
  calcium: 'Calcium',
  alkalinity: 'Alkalinity',
  magnesium: 'Magnesium',
};

const FLOAT_FIELDS = Object.keys(PARAM_LABELS) as (keyof WaterParameter)[];

interface WaterParameterListProps {
  entries: WaterParameter[];
}

export default function WaterParameterList({ entries }: WaterParameterListProps) {
  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-gray-500">
        No water tests logged yet. Add your first entry above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => {
        const presentParams = FLOAT_FIELDS.filter(
          (f) => entry[f] !== null && entry[f] !== undefined
        );

        return (
          <li
            key={entry.id}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">
                {format(new Date(entry.loggedAt ?? entry.createdAt), 'PPp')}
              </span>
            </div>

            {presentParams.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {presentParams.map((f) => (
                  <span
                    key={String(f)}
                    className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800"
                  >
                    {PARAM_LABELS[String(f)]}: {String(entry[f])}
                  </span>
                ))}
              </div>
            )}

            {entry.comment && (
              <p className="mt-2 text-sm text-gray-600">{entry.comment}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
