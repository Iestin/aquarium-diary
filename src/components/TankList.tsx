import { Link } from 'react-router-dom';
import { formatDistanceToNowStrict } from 'date-fns';
import type { Tank, WaterParameterKey } from '@/types';
import type { TankSummary } from '@/db';
import { WATER_TYPE_BADGE } from '@/tankStyles';
import { PARAMETER_INFO } from '@/waterParameters';
import { ChevronRightIcon } from '@/ui/icons';

/** Shown on the card when present, in this order (the nitrogen cycle first). */
const CARD_PARAMETERS: WaterParameterKey[] = ['ammonia', 'nitrite', 'nitrate', 'ph', 'temperature', 'salinity'];
const MAX_CARD_PARAMETERS = 4;
/** Shorter labels where the full one doesn't fit a quarter of a phone-width card. */
const SHORT_LABELS: Partial<Record<WaterParameterKey, string>> = { temperature: 'Temp', alkalinity: 'Alk' };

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
        <p className="text-lg font-medium text-ink">No tanks yet</p>
        <p className="mt-1 text-sm text-ink-muted">Tap + to add your first tank.</p>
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
            <Link
              to={`/tanks/${tank.id}`}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm active:bg-surface-muted"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-base font-semibold text-ink">{tank.name}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${WATER_TYPE_BADGE[tank.waterType]}`}>
                    {tank.waterType}
                  </span>
                </div>

                {latestTest ? (
                  <>
                    {shownParameters.length > 0 && (
                      <dl className="mt-3 grid grid-cols-4 gap-2">
                        {shownParameters.map((key) => (
                          <div key={key} className="min-w-0">
                            <dt className="truncate text-xs text-ink-muted">{SHORT_LABELS[key] ?? PARAMETER_INFO[key].label}</dt>
                            <dd className="text-base font-semibold tabular-nums text-ink">
                              {latestTest[key]}
                              {PARAMETER_INFO[key].unit && <span className="ml-0.5 text-xs font-normal text-ink-muted">{PARAMETER_INFO[key].unit}</span>}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <p className="mt-2 text-xs text-ink-muted">Tested {ago(latestTest.loggedAt)}</p>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-ink-muted">No water tests yet</p>
                )}
                <p className="text-xs text-ink-muted">
                  {latestWaterChange
                    ? `Water change ${ago(latestWaterChange.dateTime)} (${latestWaterChange.percentage}%)`
                    : 'No water changes yet'}
                </p>
              </div>
              <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink-muted" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
