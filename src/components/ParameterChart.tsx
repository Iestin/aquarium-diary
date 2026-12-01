import { useState } from 'react';
import { format, formatDistanceToNow, subDays } from 'date-fns';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WATER_PARAMETER_KEYS, type WaterChange, type WaterParameter, type WaterParameterKey } from '@/types';
import { PARAMETER_INFO } from '@/waterParameters';

const SERIES_COLOR = '#2563eb'; // blue-600, the app's accent
const MARKER_COLOR = '#9ca3af'; // gray-400: water changes are context, not data
const GRID_COLOR = '#e5e7eb';
const AXIS_TEXT_COLOR = '#6b7280';

const RANGES = [
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: '1y', days: 365 },
  { label: 'All', days: null },
] as const;

interface ParameterChartProps {
  tests: WaterParameter[];
  waterChanges: WaterChange[];
}

interface Point {
  time: number;
  value: number;
  comment?: string;
}

export default function ParameterChart({ tests, waterChanges }: ParameterChartProps) {
  const measured = WATER_PARAMETER_KEYS.filter((key) => tests.some((t) => t[key] !== undefined));
  const [selected, setSelected] = useState<WaterParameterKey | null>(null);
  const [rangeDays, setRangeDays] = useState<number | null>(90);

  if (measured.length === 0) {
    return <p className="py-8 text-center text-gray-500">Log a water test to see graphs.</p>;
  }

  const parameter = selected && measured.includes(selected) ? selected : measured[0];
  const { label, unit } = PARAMETER_INFO[parameter];
  const since = rangeDays === null ? -Infinity : subDays(new Date(), rangeDays).getTime();

  const points: Point[] = tests
    .filter((t) => t[parameter] !== undefined)
    .map((t) => ({ time: new Date(t.loggedAt).getTime(), value: t[parameter]!, comment: t.comment }))
    .filter((p) => p.time >= since)
    .sort((a, b) => a.time - b.time);
  const changeTimes = waterChanges.map((c) => new Date(c.dateTime).getTime()).filter((t) => t >= since);
  const latest = points.at(-1);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          value={parameter}
          onChange={(e) => setSelected(e.target.value as WaterParameterKey)}
          className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm"
          aria-label="Parameter"
        >
          {measured.map((key) => <option key={key} value={key}>{PARAMETER_INFO[key].label}</option>)}
        </select>
        <div className="ml-auto flex overflow-hidden rounded-md border border-gray-300">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setRangeDays(r.days)}
              className={`px-3 py-1.5 text-xs font-medium ${rangeDays === r.days ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">{label}{unit && ` (${unit})`}</h3>
        {latest && (
          <p className="mb-3 text-xs text-gray-500">
            Latest: <span className="font-semibold text-gray-900">{latest.value}{unit && ` ${unit}`}</span>,{' '}
            {formatDistanceToNow(latest.time, { addSuffix: true })}
          </p>
        )}

        {points.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-500">No {label} readings in this period.</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid vertical={false} stroke={GRID_COLOR} />
                <XAxis
                  dataKey="time"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(t: number) => format(t, 'd MMM')}
                  tick={{ fontSize: 11, fill: AXIS_TEXT_COLOR }}
                  tickLine={false}
                  axisLine={{ stroke: GRID_COLOR }}
                  minTickGap={24}
                  padding={{ left: 12, right: 12 }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: AXIS_TEXT_COLOR }}
                  tickLine={false}
                  axisLine={false}
                  domain={['auto', 'auto']}
                  allowDecimals
                />
                {changeTimes.map((t) => (
                  <ReferenceLine key={t} x={t} stroke={MARKER_COLOR} strokeDasharray="4 4" ifOverflow="hidden" />
                ))}
                <Tooltip content={<PointTooltip unit={unit} />} cursor={{ stroke: GRID_COLOR, strokeWidth: 1 }} />
                <Line
                  dataKey="value"
                  stroke={SERIES_COLOR}
                  strokeWidth={2}
                  dot={{ r: 4, fill: SERIES_COLOR, stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: SERIES_COLOR, stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-2 flex gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4" style={{ background: SERIES_COLOR }} /> {label}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 border-l-2 border-dashed" style={{ borderColor: MARKER_COLOR }} /> Water change
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface PointTooltipProps {
  unit: string;
  active?: boolean;
  payload?: { payload: Point }[];
}

function PointTooltip({ unit, active, payload }: PointTooltipProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="max-w-[200px] rounded-md border border-gray-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="text-gray-500">{format(point.time, 'd MMM yyyy, HH:mm')}</p>
      <p className="font-semibold text-gray-900">{point.value}{unit && ` ${unit}`}</p>
      {point.comment && <p className="mt-1 text-gray-600">{point.comment}</p>}
    </div>
  );
}
