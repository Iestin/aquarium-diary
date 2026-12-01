import { Link } from 'react-router-dom';
import { formatDistanceToNowStrict } from 'date-fns';
import type { Tank, WaterParameterKey } from '@/types';
import type { TankSummary } from '@/db';
import { WATER_TYPE_BADGE } from '@/tankStyles';
import { PARAMETER_INFO } from '@/waterParameters';

/** Shown on the card when present, in this order (the nitrogen cycle first). */
const CARD_PARAMETERS: WaterParameterKey[] = ['ammonia', 'nitrite', 'nitrate', 'ph', 'temperature', 'salinity'];
const MAX_CARD_PARAMETERS = 4;
/** Card tiles are narrow: use names where they fit, formulas where they don't. */
const CARD_LABELS: Partial<Record<WaterParameterKey, string>> = { temperature: 'Temp', alkalinity: 'Alk' };

interface TankListProps {
  tanks: Tank[];
  summaries: Map<number, TankSummary>;
}

function ago(date: string): string {
  return `${formatDistanceToNowStrict(new Date(date))} ago`;
}

export default function TankList({ tanks, summaries }: TankListProps) {
  if (tanks.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold text-ink">No tanks yet</p>
        <p className="mt-1 text-sm text-ink-muted">Tap + above to add your first tank.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {tanks.map((tank) => {
        const { latestTest, latestWaterChange } = summaries.get(tank.id!) ?? {};
        const shownParameters = CARD_PARAMETERS.filter((k) => latestTest?.[k] !== undefined).slice(0, MAX_CARD_PARAMETERS);

        return (
          <li key={tank.id}>
            <Link to={`/tanks/${tank.id}`} className="block rounded-[18px] bg-surface p-4 shadow-card active:scale-[0.99]">
              <div className="flex items-center gap-2">
                <span className="truncate text-[17px] font-semibold text-ink">{tank.name}</span>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${WATER_TYPE_BADGE[tank.waterType]}`}>
                  {tank.waterType}
                </span>
              </div>

              {shownParameters.length > 0 && (
                <dl className="mt-3 grid grid-cols-4 gap-1.5">
                  {shownParameters.map((key) => (
                    <div key={key} className="min-w-0 rounded-xl bg-surface-muted px-2 py-2">
                      <dt className="truncate text-[11px] text-ink-muted">{CARD_LABELS[key] ?? PARAMETER_INFO[key].label}</dt>
                      <dd className="text-lg font-semibold tabular-nums leading-tight text-ink">
                        {latestTest![key]}
                        {key === 'temperature' && '°'}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-2.5 flex justify-between gap-2 text-xs text-ink-muted">
                <span>{latestTest ? `Tested ${ago(latestTest.loggedAt)}` : 'No water tests yet'}</span>
                <span className="text-right">{latestWaterChange ? `Water change ${ago(latestWaterChange.dateTime)}` : 'No water changes yet'}</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
