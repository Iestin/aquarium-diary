'use client';

import React, { useState } from 'react';

const PARAMS_BY_WATER_TYPE: Record<string, string[]> = {
  Fresh: ['ph', 'ammonia', 'nitrite', 'nitrate', 'gh', 'kh', 'temperature'],
  Salt: ['ph', 'ammonia', 'nitrite', 'nitrate', 'salinity', 'calcium', 'alkalinity', 'magnesium', 'temperature'],
  Brackish: ['ph', 'ammonia', 'nitrite', 'nitrate', 'salinity', 'gh', 'kh', 'temperature'],
};

const PARAM_LABELS: Record<string, string> = {
  ph: 'pH',
  ammonia: 'Ammonia (ppm)',
  nitrite: 'Nitrite (ppm)',
  nitrate: 'Nitrate (ppm)',
  gh: 'GH (dGH)',
  kh: 'KH (dKH)',
  temperature: 'Temperature (°C)',
  salinity: 'Salinity (ppt)',
  calcium: 'Calcium (ppm)',
  alkalinity: 'Alkalinity (dKH)',
  magnesium: 'Magnesium (ppm)',
};

export interface WaterParameterFormData {
  loggedAt: string;
  comment: string;
  ph: string;
  ammonia: string;
  nitrite: string;
  nitrate: string;
  gh: string;
  kh: string;
  temperature: string;
  salinity: string;
  calcium: string;
  alkalinity: string;
  magnesium: string;
}

interface WaterParameterFormProps {
  waterType: string;
  onSubmit: (data: WaterParameterFormData) => void;
  onCancel: () => void;
}

function nowLocalDateTimeString() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const EMPTY_FIELDS = {
  ph: '', ammonia: '', nitrite: '', nitrate: '',
  gh: '', kh: '', temperature: '', salinity: '',
  calcium: '', alkalinity: '', magnesium: '',
};

export default function WaterParameterForm({ waterType, onSubmit, onCancel }: WaterParameterFormProps) {
  const [loggedAt, setLoggedAt] = useState(nowLocalDateTimeString());
  const [comment, setComment] = useState('');
  const [fields, setFields] = useState<Record<string, string>>(EMPTY_FIELDS);

  const params = PARAMS_BY_WATER_TYPE[waterType] ?? PARAMS_BY_WATER_TYPE.Fresh;

  function handleFieldChange(key: string, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      loggedAt,
      comment,
      ...EMPTY_FIELDS,
      ...fields,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="loggedAt" className="block text-sm font-medium text-gray-700">
          Date &amp; Time
        </label>
        <input
          type="datetime-local"
          id="loggedAt"
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {params.map((key) => (
          <div key={key}>
            <label htmlFor={`param-${key}`} className="block text-sm font-medium text-gray-700">
              {PARAM_LABELS[key] ?? key}
            </label>
            <input
              type="number"
              id={`param-${key}`}
              value={fields[key]}
              onChange={(e) => handleFieldChange(key, e.target.value)}
              step="any"
              min="0"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
          Comment
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Save Test
        </button>
      </div>
    </form>
  );
}
