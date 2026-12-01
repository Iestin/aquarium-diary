import { useRef, useState } from 'react';
import { format } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Tank } from '@/types';
import { db, deleteTank, DuplicateNameError, exportBackup, importBackup, saveTank } from '@/db';
import { saveTextFile } from '@/saveFile';
import TankForm, { type TankFormData } from '@/components/TankForm';
import TankList from '@/components/TankList';
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog';

export default function TanksPage() {
  // useLiveQuery re-runs the query whenever the tables it read from change,
  // so the list updates after every add/edit/delete without manual refetching.
  const tanks = useLiveQuery(() => db.tanks.orderBy('name').toArray());

  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTank, setEditingTank] = useState<Tank | null>(null);
  const [deletingTank, setDeletingTank] = useState<Tank | null>(null);
  const importInput = useRef<HTMLInputElement>(null);

  async function handleSave(formData: TankFormData) {
    try {
      await saveTank(formData, editingTank?.id);
      setShowForm(false);
      setEditingTank(null);
    } catch (err) {
      setError(err instanceof DuplicateNameError ? `A tank called "${formData.name}" already exists.` : 'Failed to save tank.');
    }
  }

  async function handleDelete() {
    if (deletingTank?.id === undefined) return;
    await deleteTank(deletingTank.id);
    setDeletingTank(null);
  }

  async function handleExport() {
    try {
      const backup = await exportBackup();
      await saveTextFile(`aquarium-diary-${format(new Date(), 'yyyy-MM-dd')}.json`, JSON.stringify(backup, null, 2), 'application/json');
    } catch (err) {
      // Closing the Android share sheet without picking a target also rejects; that's not an error.
      if (!(err instanceof Error && /cancel/i.test(err.message))) setError('Export failed.');
    }
  }

  async function handleImport(file: File) {
    if (!confirm('Importing replaces ALL current data with the backup. Continue?')) return;
    try {
      await importBackup(JSON.parse(await file.text()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink">My Tanks</h1>
        {!showForm && !editingTank && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add Tank
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 dark:bg-red-950/60 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      {(showForm || editingTank) && (
        <div className="mb-6 rounded-lg border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-ink">{editingTank ? 'Edit Tank' : 'New Tank'}</h2>
          <TankForm
            initialValues={editingTank ?? undefined}
            onSubmit={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingTank(null);
            }}
          />
        </div>
      )}

      {tanks === undefined ? (
        <p className="text-center text-ink-muted">Loading tanks…</p>
      ) : (
        <TankList
          tanks={tanks}
          onEdit={(tank) => {
            setEditingTank(tank);
            setShowForm(false);
          }}
          onDelete={setDeletingTank}
        />
      )}

      <section className="mt-12 border-t border-line pt-6">
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">Backup</h2>
        <div className="flex gap-3">
          <button onClick={handleExport} className="rounded-md border border-line-strong px-3 py-1.5 text-sm text-ink-soft hover:bg-surface-muted">
            Export
          </button>
          <button onClick={() => importInput.current?.click()} className="rounded-md border border-line-strong px-3 py-1.5 text-sm text-ink-soft hover:bg-surface-muted">
            Import
          </button>
          <input
            ref={importInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImport(file);
              e.target.value = '';
            }}
          />
        </div>
      </section>

      {deletingTank && (
        <DeleteConfirmDialog tankName={deletingTank.name} onConfirm={handleDelete} onCancel={() => setDeletingTank(null)} />
      )}
    </main>
  );
}
