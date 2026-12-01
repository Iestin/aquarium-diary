import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Table } from 'dexie';
import type { Livestock } from '@/types';
import { db, deleteTank, DuplicateNameError, localInputToIso, parseWaterParameterFields, saveLivestock, saveTank } from '@/db';
import { buildTimeline, deleteLog, LOG_KINDS, LOG_KIND_INFO, type LogKind, type LogRecord } from '@/timeline';
import { WATER_TYPE_BADGE } from '@/tankStyles';
import TankForm, { type TankFormData } from '@/components/TankForm';
import LivestockForm, { type LivestockFormData } from '@/components/LivestockForm';
import LivestockList from '@/components/LivestockList';
import WaterParameterForm, { type WaterParameterFormData } from '@/components/WaterParameterForm';
import WaterChangeForm, { type WaterChangeFormData } from '@/components/WaterChangeForm';
import AdditiveForm, { type AdditiveFormData } from '@/components/AdditiveForm';
import FilterCleaningForm, { type FilterCleaningFormData } from '@/components/FilterCleaningForm';
import DeathLogForm, { type DeathLogFormData } from '@/components/DeathLogForm';
import MedicalForm, { type MedicalFormData } from '@/components/MedicalForm';
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog';
import Timeline from '@/components/Timeline';
import AppHeader, { HeaderButton } from '@/ui/AppHeader';
import BottomSheet from '@/ui/BottomSheet';
import Fab from '@/ui/Fab';
import { ChevronRightIcon, PencilIcon } from '@/ui/icons';

// The chart library is most of the bundle, so it's only loaded when Graphs is opened.
const ParameterChart = lazy(() => import('@/components/ParameterChart'));

const dangerButtonClass =
  'mt-6 w-full rounded-md border border-red-300 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/60';

const TABS = [
  { id: 'log', label: 'Log' },
  { id: 'graphs', label: 'Graphs' },
  { id: 'livestock', label: 'Livestock' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/** Which bottom sheet is open, and what it's editing (if anything). */
type Sheet =
  | { type: 'pickLog' }
  | { type: 'log'; kind: LogKind; editing?: LogRecord }
  | { type: 'livestock'; editing?: Livestock }
  | { type: 'tank' };

/** Distinct non-empty values, in the order given. */
function distinct(values: (string | undefined)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))];
}

export default function TankDetailPage() {
  const tankId = Number(useParams().id);
  const navigate = useNavigate();
  // The tab lives in the URL (#/tanks/3?tab=graphs) so Back and reload keep it.
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: TabId = TABS.some((t) => t.id === searchParams.get('tab')) ? (searchParams.get('tab') as TabId) : 'log';

  // `null` = looked up and not found; `undefined` = still loading.
  const tank = useLiveQuery(async () => (await db.tanks.get(tankId)) ?? null, [tankId]);
  const livestock = useLiveQuery(() => db.livestock.where('tankId').equals(tankId).sortBy('name'), [tankId]);
  const logs = useLiveQuery(async () => {
    const [waterParameters, waterChanges, additiveDoses, filterCleanings, deathEvents, medicalEvents] = await Promise.all([
      db.waterParameters.where('tankId').equals(tankId).toArray(),
      db.waterChanges.where('tankId').equals(tankId).toArray(),
      db.additiveDoses.where('tankId').equals(tankId).toArray(),
      db.filterCleanings.where('tankId').equals(tankId).toArray(),
      db.deathEvents.where('tankId').equals(tankId).toArray(),
      db.medicalEvents.where('tankId').equals(tankId).toArray(),
    ]);
    return { waterParameters, waterChanges, additiveDoses, filterCleanings, deathEvents, medicalEvents };
  }, [tankId]);

  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeSheet = () => setSheet(null);
  const editingLog = sheet?.type === 'log' ? sheet.editing : undefined;

  /** Adds a new log, or replaces the one being edited (replacing also drops fields that were cleared). */
  async function saveLog<T extends { id?: number }>(table: Table<T, number>, record: T) {
    const id = editingLog?.record.id;
    if (id !== undefined) await table.put({ ...record, id });
    else await table.add(record);
    closeSheet();
  }

  async function handleTankSubmit(formData: TankFormData) {
    try {
      await saveTank(formData, tankId);
      closeSheet();
    } catch (err) {
      setError(err instanceof DuplicateNameError ? `A tank called "${formData.name}" already exists.` : 'Failed to save tank.');
      closeSheet();
    }
  }

  async function handleDeleteTank() {
    await deleteTank(tankId);
    navigate('/', { replace: true });
  }

  async function handleLivestockSubmit(formData: LivestockFormData) {
    try {
      await saveLivestock(tankId, formData, sheet?.type === 'livestock' ? sheet.editing?.id : undefined);
      closeSheet();
    } catch (err) {
      setError(err instanceof DuplicateNameError ? `"${formData.name}" is already in this tank. Edit its count instead.` : 'Failed to save livestock.');
      closeSheet();
    }
  }

  async function handleLivestockRemove(item: Livestock) {
    if (item.id === undefined || !confirm(`Remove ${item.name} from this tank?`)) return;
    await db.livestock.delete(item.id);
    closeSheet();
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

  async function handleMedicalSubmit({ type, occurredAt, speciesName, condition, count, comment }: MedicalFormData) {
    await saveLog(db.medicalEvents, {
      tankId,
      type,
      occurredAt: localInputToIso(occurredAt),
      speciesName: speciesName || undefined,
      condition: condition || undefined,
      count: count ? Number(count) : undefined,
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
  const newestFirst = <T,>(items: T[], date: (item: T) => string) => [...items].sort((a, b) => date(b).localeCompare(date(a)));
  const knownProducts = distinct(newestFirst(logs.additiveDoses, (d) => d.dosedAt).map((d) => d.product));
  const knownFilters = distinct(newestFirst(logs.filterCleanings, (f) => f.cleanedAt).map((f) => f.filterName));
  const knownSpecies = distinct([
    ...(livestock ?? []).map((l) => l.name),
    ...logs.deathEvents.map((d) => d.speciesName),
    ...logs.medicalEvents.map((m) => m.speciesName),
  ]);
  const knownConditions = distinct(
    newestFirst(logs.medicalEvents.filter((m) => m.type === 'illness'), (m) => m.occurredAt).map((m) => m.condition),
  );

  function renderLogForm(kind: LogKind): ReactNode {
    switch (kind) {
      case 'waterTest':
        return (
          <WaterParameterForm
            waterType={tank!.waterType}
            initialValues={editingLog?.kind === 'waterTest' ? editingLog.record : undefined}
            onSubmit={handleWaterParameterSubmit}
            onCancel={closeSheet}
          />
        );
      case 'waterChange':
        return (
          <WaterChangeForm
            initialValues={editingLog?.kind === 'waterChange' ? editingLog.record : undefined}
            onSubmit={handleWaterChangeSubmit}
            onCancel={closeSheet}
          />
        );
      case 'dose':
        return (
          <AdditiveForm
            knownProducts={knownProducts}
            initialValues={editingLog?.kind === 'dose' ? editingLog.record : undefined}
            onSubmit={handleAdditiveSubmit}
            onCancel={closeSheet}
          />
        );
      case 'filterCleaning':
        return (
          <FilterCleaningForm
            knownFilters={knownFilters}
            initialValues={editingLog?.kind === 'filterCleaning' ? editingLog.record : undefined}
            onSubmit={handleFilterCleaningSubmit}
            onCancel={closeSheet}
          />
        );
      case 'medical':
        return (
          <MedicalForm
            knownSpecies={knownSpecies}
            knownConditions={knownConditions}
            initialValues={editingLog?.kind === 'medical' ? editingLog.record : undefined}
            onSubmit={handleMedicalSubmit}
            onCancel={closeSheet}
          />
        );
      case 'death':
        return (
          <DeathLogForm
            knownSpecies={knownSpecies}
            initialValues={editingLog?.kind === 'death' ? editingLog.record : undefined}
            onSubmit={handleDeathSubmit}
            onCancel={closeSheet}
          />
        );
    }
  }

  function renderSheet(): ReactNode {
    if (!sheet) return null;
    switch (sheet.type) {
      case 'pickLog':
        return (
          <BottomSheet title="Log something" onClose={closeSheet}>
            <ul className="-mx-2">
              {LOG_KINDS.map((kind) => (
                <li key={kind}>
                  <button
                    onClick={() => setSheet({ type: 'log', kind })}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-surface-muted"
                  >
                    <span className={`h-3 w-3 shrink-0 rounded-full ${LOG_KIND_INFO[kind].dotClass}`} />
                    <span className="flex-1 font-medium text-ink">{LOG_KIND_INFO[kind].label}</span>
                    <ChevronRightIcon className="h-5 w-5 text-ink-muted" />
                  </button>
                </li>
              ))}
            </ul>
          </BottomSheet>
        );
      case 'log':
        return (
          // key: switching between entries remounts the form so its fields reset.
          <BottomSheet
            key={sheet.editing?.record.id ?? 'new'}
            title={`${sheet.editing ? 'Edit' : 'Log'} ${LOG_KIND_INFO[sheet.kind].label.toLowerCase()}`}
            onClose={closeSheet}
          >
            {renderLogForm(sheet.kind)}
            {sheet.editing && (
              <button
                onClick={async () => {
                  if (confirm(`Delete this ${LOG_KIND_INFO[sheet.kind].label.toLowerCase()} entry?`)) {
                    await deleteLog(sheet.editing!);
                    closeSheet();
                  }
                }}
                className={dangerButtonClass}
              >
                Delete entry
              </button>
            )}
          </BottomSheet>
        );
      case 'livestock':
        return (
          <BottomSheet title={sheet.editing ? `Edit ${sheet.editing.name}` : 'Add livestock'} onClose={closeSheet}>
            <LivestockForm initialValues={sheet.editing} onSubmit={handleLivestockSubmit} onCancel={closeSheet} />
            {sheet.editing && (
              <button
                onClick={() => handleLivestockRemove(sheet.editing!)}
                className={dangerButtonClass}
              >
                Remove from tank
              </button>
            )}
          </BottomSheet>
        );
      case 'tank':
        return (
          <BottomSheet title="Edit tank" onClose={closeSheet}>
            <TankForm initialValues={tank!} onSubmit={handleTankSubmit} onCancel={closeSheet} />
            <button
              onClick={() => { closeSheet(); setConfirmingDelete(true); }}
              className={dangerButtonClass}
            >
              Delete tank…
            </button>
          </BottomSheet>
        );
    }
  }

  return (
    <>
      <AppHeader
        title={tank.name}
        backTo="/"
        actions={
          <HeaderButton label="Edit tank" onClick={() => setSheet({ type: 'tank' })}>
            <PencilIcon />
          </HeaderButton>
        }
      />

      <main className="mx-auto max-w-2xl px-4 pb-28 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${WATER_TYPE_BADGE[tank.waterType]}`}>{tank.waterType}</span>
          {tank.description && <span className="text-sm text-ink-soft">{tank.description}</span>}
        </div>

        <nav className="mt-4 flex rounded-lg bg-surface-muted p-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setSearchParams({ tab: t.id }, { replace: true })}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {error && (
          <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300">
            {error}
            <button onClick={() => setError(null)} className="ml-2 font-medium underline">Dismiss</button>
          </div>
        )}

        <div className="mt-5">
          {tab === 'log' && (
            <Timeline entries={timeline} onEdit={(entry) => setSheet({ type: 'log', kind: entry.kind, editing: entry } as Sheet)} />
          )}

          {tab === 'graphs' && (
            <Suspense fallback={<p className="py-8 text-center text-ink-muted">Loading graphs…</p>}>
              <ParameterChart tests={logs.waterParameters} waterChanges={logs.waterChanges} />
            </Suspense>
          )}

          {tab === 'livestock' && (
            <LivestockList
              livestock={livestock ?? []}
              onEdit={(item) => setSheet({ type: 'livestock', editing: item })}
            />
          )}
        </div>
      </main>

      {tab === 'log' && <Fab label="Log" onClick={() => setSheet({ type: 'pickLog' })} />}
      {tab === 'livestock' && <Fab label="Add" onClick={() => setSheet({ type: 'livestock' })} />}

      {renderSheet()}

      {confirmingDelete && (
        <DeleteConfirmDialog tankName={tank.name} onConfirm={handleDeleteTank} onCancel={() => setConfirmingDelete(false)} />
      )}
    </>
  );
}
