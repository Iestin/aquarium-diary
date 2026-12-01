import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Livestock } from '@/types';
import { db, DuplicateNameError, localInputToIso, parseWaterParameterFields, saveLivestock } from '@/db';
import LivestockForm, { type LivestockFormData } from '@/components/LivestockForm';
import LivestockList from '@/components/LivestockList';
import WaterParameterForm, { type WaterParameterFormData } from '@/components/WaterParameterForm';
import WaterParameterList from '@/components/WaterParameterList';
import DeathLogForm, { type DeathLogFormData } from '@/components/DeathLogForm';
import DeathLogList from '@/components/DeathLogList';
import WaterChangeForm, { type WaterChangeFormData } from '@/components/WaterChangeForm';
import WaterChangeList from '@/components/WaterChangeList';

const WATER_TYPE_COLORS: Record<string, string> = {
  Fresh: 'bg-green-100 text-green-800',
  Brackish: 'bg-yellow-100 text-yellow-800',
  Salt: 'bg-blue-100 text-blue-800',
};

type OpenForm = 'livestock' | 'waterParameter' | 'death' | 'waterChange' | null;

export default function TankDetailPage() {
  const tankId = Number(useParams().id);

  // `null` = looked up and not found; `undefined` = still loading.
  const tank = useLiveQuery(async () => (await db.tanks.get(tankId)) ?? null, [tankId]);
  const livestock = useLiveQuery(() => db.livestock.where('tankId').equals(tankId).sortBy('name'), [tankId]);
  const waterParameters = useLiveQuery(
    () => db.waterParameters.where('tankId').equals(tankId).reverse().sortBy('loggedAt'),
    [tankId],
  );
  const deathEvents = useLiveQuery(() => db.deathEvents.where('tankId').equals(tankId).reverse().sortBy('createdAt'), [tankId]);
  const waterChanges = useLiveQuery(() => db.waterChanges.where('tankId').equals(tankId).reverse().sortBy('dateTime'), [tankId]);

  const [openForm, setOpenForm] = useState<OpenForm>(null);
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

  async function handleDeathSubmit(formData: DeathLogFormData) {
    await db.deathEvents.add({ ...formData, tankId, createdAt: new Date().toISOString() });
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

  if (tank === undefined) return <p className="p-8 text-center text-gray-500">Loading…</p>;
  if (tank === null) {
    return (
      <main className="p-8 text-center">
        <p className="text-gray-700">Tank not found.</p>
        <Link to="/" className="text-blue-600 underline">Back to tanks</Link>
      </main>
    );
  }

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

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">Dismiss</button>
        </div>
      )}

      <Section
        title="Livestock"
        addLabel="Add Livestock"
        isOpen={openForm === 'livestock'}
        onOpen={() => { setEditingLivestock(null); setOpenForm('livestock'); }}
        form={
          <LivestockForm
            key={editingLivestock?.id ?? 'new'}
            initialValues={editingLivestock ?? undefined}
            onSubmit={handleLivestockSubmit}
            onCancel={closeForm}
          />
        }
      >
        <LivestockList
          livestock={livestock ?? []}
          onEdit={(item) => { setEditingLivestock(item); setOpenForm('livestock'); }}
          onRemove={(item) => item.id !== undefined && db.livestock.delete(item.id)}
        />
      </Section>

      <Section
        title="Water Parameters"
        addLabel="Log Test"
        isOpen={openForm === 'waterParameter'}
        onOpen={() => setOpenForm('waterParameter')}
        form={<WaterParameterForm waterType={tank.waterType} onSubmit={handleWaterParameterSubmit} onCancel={closeForm} />}
      >
        <WaterParameterList entries={waterParameters ?? []} />
      </Section>

      <Section
        title="Water Changes"
        addLabel="Log Water Change"
        isOpen={openForm === 'waterChange'}
        onOpen={() => setOpenForm('waterChange')}
        form={<WaterChangeForm onSubmit={handleWaterChangeSubmit} onCancel={closeForm} />}
      >
        <WaterChangeList entries={waterChanges ?? []} />
      </Section>

      <Section
        title="Deaths"
        addLabel="Log Death"
        isOpen={openForm === 'death'}
        onOpen={() => setOpenForm('death')}
        form={<DeathLogForm onSubmit={handleDeathSubmit} onCancel={closeForm} />}
      >
        <DeathLogList events={deathEvents ?? []} />
      </Section>
    </main>
  );
}

interface SectionProps {
  title: string;
  addLabel: string;
  isOpen: boolean;
  onOpen: () => void;
  form: ReactNode;
  children: ReactNode;
}

function Section({ title, addLabel, isOpen, onOpen, form, children }: SectionProps) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        {!isOpen && (
          <button onClick={onOpen} className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
            {addLabel}
          </button>
        )}
      </div>
      {isOpen && <div className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">{form}</div>}
      {children}
    </section>
  );
}
