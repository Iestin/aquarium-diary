import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Table } from 'dexie';
import type { Livestock } from '@/types';
import { db, DuplicateNameError, localInputToIso, parseWaterParameterFields, saveLivestock } from '@/db';
import { buildTimeline, LOG_KIND_INFO, type LogKind, type LogRecord } from '@/timeline';
import LivestockForm, { type LivestockFormData } from '@/components/LivestockForm';
import LivestockList from '@/components/LivestockList';
import WaterParameterForm, { type WaterParameterFormData } from '@/components/WaterParameterForm';
import WaterChangeForm, { type WaterChangeFormData } from '@/components/WaterChangeForm';
import AdditiveForm, { type AdditiveFormData } from '@/components/AdditiveForm';
import FilterCleaningForm, { type FilterCleaningFormData } from '@/components/FilterCleaningForm';
import DeathLogForm, { type DeathLogFormData } from '@/components/DeathLogForm';
import Timeline from '@/components/Timeline';

// The chart library is most of the bundle, so it's only loaded when Graphs is opened.
const ParameterChart = lazy(() => import('@/components/ParameterChart'));

const WATER_TYPE_COLORS: Record<string, string> = {
  Fresh: 'bg-green-100 dark:bg-green-900/60 text-green-800 dark:text-green-200',
  Brackish: 'bg-yellow-100 dark:bg-yellow-900/60 text-yellow-800 dark:text-yellow-200',
  Salt: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200',
};

const TABS = [
  { id: 'log', label: 'Log' },
  { id: 'graphs', label: 'Graphs' },
  { id: 'livestock', label: 'Livestock' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/** Distinct non-empty values, most recently used first. */
function recentDistinct(values: (string | undefined)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))];
}

export default function TankDetailPage() {
  const tankId = Number(useParams().id);
  // The tab lives in the URL (#/tanks/3?tab=graphs) so Back and reload keep it.
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: TabId = TABS.some((t) => t.id === searchParams.get('tab')) ? (searchParams.get('tab') as TabId) : 'log';

  // `null` = looked up and not found; `undefined` = still loading.
  const tank = useLiveQuery(async () => (await db.tanks.get(tankId)) ?? null, [tankId]);
  const livestock = useLiveQuery(() => db.livestock.where('tankId').equals(tankId).sortBy('name'), [tankId]);
  const logs = useLiveQuery(async () => {
    const [waterParameters, waterChanges, additiveDoses, filterCleanings, deathEvents] = await Promise.all([
      db.waterParameters.where('tankId').equals(tankId).toArray(),
      db.waterChanges.where('tankId').equals(tankId).toArray(),
      db.additiveDoses.where('tankId').equals(tankId).toArray(),
      db.filterCleanings.where('tankId').equals(tankId).toArray(),
      db.deathEvents.where('tankId').equals(tankId).toArray(),
    ]);
    return { waterParameters, waterChanges, additiveDoses, filterCleanings, deathEvents };
  }, [tankId]);

  const [openForm, setOpenForm] = useState<LogKind | 'livestock' | null>(null);
  const [editingLivestock, setEditingLivestock] = useState<Livestock | null>(null);
  const [editingLog, setEditingLog] = useState<LogRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  function closeForm() {
    setOpenForm(null);
    setEditingLivestock(null);
    setEditingLog(null);
  }

  function startEditing(log: LogRecord) {
    setEditingLog(log);
    setOpenForm(log.kind);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Adds a new log, or replaces the one being edited (replacing also drops fields that were cleared). */
  async function saveLog<T extends { id?: number }>(table: Table<T, number>, record: T) {
    const id = editingLog?.record.id;
    if (id !== undefined) await table.put({ ...record, id });
    else await table.add(record);
    closeForm();
  }

  async function handleLivestockSubmit(formData: LivestockFormData) {
    try {
      await saveLivestock(tankId, formData, editingLivestock?.id);
      closeForm();
    } catch (err) {
      setError(err instanceof DuplicateNameError ? `"${formData.name}" is already in this tank. Edit its count instead.` : 'Failed to save livestock.');
    }
  }

  async function handleWaterParameterSubmit({ loggedAt, comment, ...fields }: WaterParameterFormData) {
    await saveLog(db.waterParameters, {
      tankId,
      loggedAt: localInputToIso(loggedAt),
      comment: comment.trim() || undefined,
      ...parseWaterParameterFields(fields),
    });
  }

  async function handleWaterChangeSubmit({ percentage, dateTime, comment }: WaterChangeFormData) {
    await saveLog(db.waterChanges, { tankId, percentage, dateTime: localInputToIso(dateTime), comment: comment.trim() || undefined });
  }

  async function handleAdditiveSubmit({ dosedAt, comment, ...rest }: AdditiveFormData) {
    await saveLog(db.additiveDoses, { ...rest, tankId, dosedAt: localInputToIso(dosedAt), comment: comment.trim() || undefined });
  }

  async function handleFilterCleaningSubmit({ cleanedAt, filterName, comment }: FilterCleaningFormData) {
    await saveLog(db.filterCleanings, {
      tankId,
      cleanedAt: localInputToIso(cleanedAt),
      filterName: filterName || undefined,
      comment: comment.trim() || undefined,
    });
  }

  async function handleDeathSubmit({ speciesName, count, diedAt, description }: DeathLogFormData) {
    await saveLog(db.deathEvents, {
      tankId,
      speciesName,
      count,
      createdAt: localInputToIso(diedAt),
      description: description.trim() || undefined,
    });
  }

  if (tank === undefined || logs === undefined) return <p className="p-8 text-center text-ink-muted">Loading…</p>;
  if (tank === null) {
    return (
      <main className="p-8 text-center">
        <p className="text-ink-soft">Tank not found.</p>
        <Link to="/" className="text-accent underline">Back to tanks</Link>
      </main>
    );
  }

  const timeline = buildTimeline(logs);
  const knownProducts = recentDistinct(
    [...logs.additiveDoses].sort((a, b) => b.dosedAt.localeCompare(a.dosedAt)).map((d) => d.product),
  );
  const knownFilters = recentDistinct(
    [...logs.filterCleanings].sort((a, b) => b.cleanedAt.localeCompare(a.cleanedAt)).map((f) => f.filterName),
  );
  const knownSpecies = recentDistinct([...(livestock ?? []).map((l) => l.name), ...logs.deathEvents.map((d) => d.speciesName)]);
  // Remount the form when switching between "new" and a specific entry, so its fields reset.
  const formKey = editingLog?.record.id ?? 'new';

  const logForms: Record<LogKind, ReactNode> = {
    waterTest: (
      <WaterParameterForm
        key={formKey}
        waterType={tank.waterType}
        initialValues={editingLog?.kind === 'waterTest' ? editingLog.record : undefined}
        onSubmit={handleWaterParameterSubmit}
        onCancel={closeForm}
      />
    ),
    waterChange: (
      <WaterChangeForm
        key={formKey}
        initialValues={editingLog?.kind === 'waterChange' ? editingLog.record : undefined}
        onSubmit={handleWaterChangeSubmit}
        onCancel={closeForm}
      />
    ),
    dose: (
      <AdditiveForm
        key={formKey}
        knownProducts={knownProducts}
        initialValues={editingLog?.kind === 'dose' ? editingLog.record : undefined}
        onSubmit={handleAdditiveSubmit}
        onCancel={closeForm}
      />
    ),
    filterCleaning: (
      <FilterCleaningForm
        key={formKey}
        knownFilters={knownFilters}
        initialValues={editingLog?.kind === 'filterCleaning' ? editingLog.record : undefined}
        onSubmit={handleFilterCleaningSubmit}
        onCancel={closeForm}
      />
    ),
    death: (
      <DeathLogForm
        key={formKey}
        knownSpecies={knownSpecies}
        initialValues={editingLog?.kind === 'death' ? editingLog.record : undefined}
        onSubmit={handleDeathSubmit}
        onCancel={closeForm}
      />
    ),
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/" className="text-sm text-accent">← All tanks</Link>
      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-ink">{tank.name}</h1>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${WATER_TYPE_COLORS[tank.waterType]}`}>
          {tank.waterType}
        </span>
      </div>
      {tank.description && <p className="mt-1 text-ink-soft">{tank.description}</p>}

      <nav className="mt-6 flex border-b border-line" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => { closeForm(); setSearchParams({ tab: t.id }, { replace: true }); }}
            className={`-mb-px flex-1 border-b-2 py-2 text-sm font-medium ${
              tab === t.id ? 'border-accent text-accent' : 'border-transparent text-ink-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 dark:bg-red-950/60 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">Dismiss</button>
        </div>
      )}

      <div className="mt-6">
        {tab === 'log' && (
          <>
            {openForm && openForm !== 'livestock' ? (
              <div className="mb-6 rounded-lg border border-line bg-surface p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-ink">
                  {editingLog ? 'Edit' : 'Log'} {LOG_KIND_INFO[openForm].label.toLowerCase()}
                </h2>
                {logForms[openForm]}
              </div>
            ) : (
              <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(logForms) as LogKind[]).map((kind) => (
                  <button
                    key={kind}
                    onClick={() => setOpenForm(kind)}
                    className="rounded-md border border-line-strong bg-surface px-3 py-2.5 text-sm font-medium text-ink shadow-sm hover:bg-surface-muted"
                  >
                    + {LOG_KIND_INFO[kind].label}
                  </button>
                ))}
              </div>
            )}
            <Timeline entries={timeline} onEdit={startEditing} />
          </>
        )}

        {tab === 'graphs' && (
          <Suspense fallback={<p className="py-8 text-center text-ink-muted">Loading graphs…</p>}>
            <ParameterChart tests={logs.waterParameters} waterChanges={logs.waterChanges} />
          </Suspense>
        )}

        {tab === 'livestock' && (
          <>
            {openForm === 'livestock' ? (
              <div className="mb-4 rounded-lg border border-line bg-surface p-5 shadow-sm">
                <LivestockForm
                  key={editingLivestock?.id ?? 'new'}
                  initialValues={editingLivestock ?? undefined}
                  onSubmit={handleLivestockSubmit}
                  onCancel={closeForm}
                />
              </div>
            ) : (
              <button
                onClick={() => setOpenForm('livestock')}
                className="mb-4 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Add Livestock
              </button>
            )}
            <LivestockList
              livestock={livestock ?? []}
              onEdit={(item) => { setEditingLivestock(item); setOpenForm('livestock'); }}
              onRemove={(item) => item.id !== undefined && db.livestock.delete(item.id)}
            />
          </>
        )}
      </div>
    </main>
  );
}
