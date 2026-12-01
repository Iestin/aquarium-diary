import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Livestock } from '@/types';
import { db, DuplicateNameError, localInputToIso, parseWaterParameterFields, saveLivestock } from '@/db';
import { buildTimeline, LOG_KIND_INFO, type LogKind } from '@/timeline';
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
  Fresh: 'bg-green-100 text-green-800',
  Brackish: 'bg-yellow-100 text-yellow-800',
  Salt: 'bg-blue-100 text-blue-800',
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
  const [error, setError] = useState<string | null>(null);

  function closeForm() {
    setOpenForm(null);
    setEditingLivestock(null);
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
    await db.waterParameters.add({
      tankId,
      loggedAt: localInputToIso(loggedAt),
      comment: comment.trim() || undefined,
      ...parseWaterParameterFields(fields),
    });
    closeForm();
  }

  async function handleWaterChangeSubmit(formData: WaterChangeFormData) {
    await db.waterChanges.add({
      tankId,
      percentage: Number(formData.percentage),
      dateTime: localInputToIso(formData.dateTime),
      comment: formData.comment?.trim() || undefined,
    });
    closeForm();
  }

  async function handleAdditiveSubmit({ dosedAt, comment, ...rest }: AdditiveFormData) {
    await db.additiveDoses.add({ ...rest, tankId, dosedAt: localInputToIso(dosedAt), comment: comment.trim() || undefined });
    closeForm();
  }

  async function handleFilterCleaningSubmit({ cleanedAt, filterName, comment }: FilterCleaningFormData) {
    await db.filterCleanings.add({
      tankId,
      cleanedAt: localInputToIso(cleanedAt),
      filterName: filterName || undefined,
      comment: comment.trim() || undefined,
    });
    closeForm();
  }

  async function handleDeathSubmit(formData: DeathLogFormData) {
    await db.deathEvents.add({ ...formData, tankId, createdAt: new Date().toISOString() });
    closeForm();
  }

  if (tank === undefined || logs === undefined) return <p className="p-8 text-center text-gray-500">Loading…</p>;
  if (tank === null) {
    return (
      <main className="p-8 text-center">
        <p className="text-gray-700">Tank not found.</p>
        <Link to="/" className="text-blue-600 underline">Back to tanks</Link>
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

  const logForms: Record<LogKind, ReactNode> = {
    waterTest: <WaterParameterForm waterType={tank.waterType} onSubmit={handleWaterParameterSubmit} onCancel={closeForm} />,
    waterChange: <WaterChangeForm onSubmit={handleWaterChangeSubmit} onCancel={closeForm} />,
    dose: <AdditiveForm knownProducts={knownProducts} onSubmit={handleAdditiveSubmit} onCancel={closeForm} />,
    filterCleaning: <FilterCleaningForm knownFilters={knownFilters} onSubmit={handleFilterCleaningSubmit} onCancel={closeForm} />,
    death: <DeathLogForm onSubmit={handleDeathSubmit} onCancel={closeForm} />,
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/" className="text-sm text-blue-600">← All tanks</Link>
      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">{tank.name}</h1>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${WATER_TYPE_COLORS[tank.waterType]}`}>
          {tank.waterType}
        </span>
      </div>
      {tank.description && <p className="mt-1 text-gray-600">{tank.description}</p>}

      <nav className="mt-6 flex border-b border-gray-200" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => { closeForm(); setSearchParams({ tab: t.id }, { replace: true }); }}
            className={`-mb-px flex-1 border-b-2 py-2 text-sm font-medium ${
              tab === t.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">Dismiss</button>
        </div>
      )}

      <div className="mt-6">
        {tab === 'log' && (
          <>
            {openForm && openForm !== 'livestock' ? (
              <div className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-gray-800">Log {LOG_KIND_INFO[openForm].label.toLowerCase()}</h2>
                {logForms[openForm]}
              </div>
            ) : (
              <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(logForms) as LogKind[]).map((kind) => (
                  <button
                    key={kind}
                    onClick={() => setOpenForm(kind)}
                    className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50"
                  >
                    + {LOG_KIND_INFO[kind].label}
                  </button>
                ))}
              </div>
            )}
            <Timeline entries={timeline} />
          </>
        )}

        {tab === 'graphs' && (
          <Suspense fallback={<p className="py-8 text-center text-gray-500">Loading graphs…</p>}>
            <ParameterChart tests={logs.waterParameters} waterChanges={logs.waterChanges} />
          </Suspense>
        )}

        {tab === 'livestock' && (
          <>
            {openForm === 'livestock' ? (
              <div className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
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
