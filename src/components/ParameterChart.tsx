import { useState } from 'react';
import { format, formatDistanceToNow, subDays } from 'date-fns';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WATER_PARAMETER_KEYS, type WaterChange, type WaterParameter, type WaterParameterKey } from '@/types';
import { PARAMETER_INFO } from '@/waterParameters';
import { usePrefersDark } from '@/usePrefersDark';

// Checked with the dataviz palette validator against each mode's surface (all checks pass).
// Water changes are amber so they read as events, clearly apart from the teal readings.
const CHART_COLORS = {
  light: { series: '#0891b2', marker: '#d97706', grid: '#d5eaef', axisText: '#5b7c88', dotRing: '#ffffff' },
  dark: { series: '#0891b2', marker: '#d97706', grid: '#16394a', axisText: '#7fa3af', dotRing: '#0b2330' },
};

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
  const colors = CHART_COLORS[usePrefersDark() ? 'dark' : 'light'];

  if (measured.length === 0) {
    return <p className="py-8 text-center text-ink-muted">Log a water test to see graphs.</p>;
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
          className="rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink"
          aria-label="Parameter"
        >
          {measured.map((key) => <option key={key} value={key}>{PARAMETER_INFO[key].label}</option>)}
        </select>
        <div className="ml-auto flex overflow-hidden rounded-xl border border-line-strong">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setRangeDays(r.days)}
              className={`px-3 py-1.5 text-xs font-medium ${rangeDays === r.days ? 'bg-cyan-700 text-white' : 'bg-surface text-ink-soft'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[18px] bg-surface p-4 shadow-card">
        <h3 className="text-sm font-semibold text-ink">{label}{unit && ` (${unit})`}</h3>
        {latest && (
          <p className="mb-3 text-xs text-ink-muted">
            Latest: <span className="font-semibold text-ink">{latest.value}{unit && ` ${unit}`}</span>,{' '}
            {formatDistanceToNow(latest.time, { addSuffix: true })}
          </p>
        )}

        {points.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">No {label} readings in this period.</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid vertical={false} stroke={colors.grid} />
                <XAxis
                  dataKey="time"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(t: number) => format(t, 'd MMM')}
                  tick={{ fontSize: 11, fill: colors.axisText }}
                  tickLine={false}
                  axisLine={{ stroke: colors.grid }}
                  minTickGap={24}
                  padding={{ left: 12, right: 12 }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: colors.axisText }}
                  tickLine={false}
                  axisLine={false}
                  domain={['auto', 'auto']}
                  allowDecimals
                />
                {changeTimes.map((t, index) => (
                  // Index key: two water changes can share the same minute.
                  <ReferenceLine key={index} x={t} stroke={colors.marker} strokeDasharray="4 4" ifOverflow="hidden" />
                ))}
                <Tooltip content={<PointTooltip unit={unit} />} cursor={{ stroke: colors.grid, strokeWidth: 1 }} />
                <Line
                  dataKey="value"
                  stroke={colors.series}
                  strokeWidth={2}
                  dot={{ r: 4, fill: colors.series, stroke: colors.dotRing, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: colors.series, stroke: colors.dotRing, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-2 flex gap-4 text-xs text-ink-soft">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4" style={{ background: colors.series }} /> {label}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 border-l-2 border-dashed" style={{ borderColor: colors.marker }} /> Water change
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
    <div className="max-w-[200px] rounded-xl bg-surface px-3 py-2 text-xs shadow-card">
      <p className="text-ink-muted">{format(point.time, 'd MMM yyyy, HH:mm')}</p>
      <p className="font-semibold text-ink">{point.value}{unit && ` ${unit}`}</p>
      {point.comment && <p className="mt-1 text-ink-soft">{point.comment}</p>}
    </div>
  );
}
