import { useRef, useState } from 'react';
import { format } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DuplicateNameError, exportBackup, getTankSummaries, importBackup, saveTank } from '@/db';
import { saveTextFile } from '@/saveFile';
import TankForm, { type TankFormData } from '@/components/TankForm';
import TankList from '@/components/TankList';
import AppHeader, { HeaderButton } from '@/ui/AppHeader';
import BottomSheet from '@/ui/BottomSheet';
import { PlusIcon } from '@/ui/icons';

export default function TanksPage() {
  // useLiveQuery re-runs the query whenever the tables it read from change,
  // so the list updates after every add/edit/delete without manual refetching.
  const data = useLiveQuery(async () => {
    const tanks = await db.tanks.orderBy('name').toArray();
    const summaries = await getTankSummaries(tanks.map((t) => t.id!));
    return { tanks, summaries };
  });

  const [error, setError] = useState<string | null>(null);
  const [addingTank, setAddingTank] = useState(false);
  const importInput = useRef<HTMLInputElement>(null);

  async function handleCreate(formData: TankFormData) {
    try {
      await saveTank(formData);
      setAddingTank(false);
    } catch (err) {
      setError(err instanceof DuplicateNameError ? `A tank called "${formData.name}" already exists.` : 'Failed to save tank.');
      setAddingTank(false);
    }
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
      // JSON.parse throws SyntaxError for files that aren't JSON at all.
      const notABackup = err instanceof SyntaxError || (err instanceof Error && err.message.includes('not an Aquarium Diary backup'));
      setError(notABackup ? 'This file is not an Aquarium Diary backup.' : 'Import failed. Your existing data was not changed.');
    }
  }

  return (
    <>
      <AppHeader
        title="Aquarium Diary"
        subtitle={data && data.tanks.length > 0 ? `${data.tanks.length} ${data.tanks.length === 1 ? 'tank' : 'tanks'}` : undefined}
        actions={
          <HeaderButton label="Add tank" onClick={() => setAddingTank(true)}>
            <PlusIcon className="h-6 w-6" />
          </HeaderButton>
        }
      />

      <main className="mx-auto max-w-2xl px-4 pb-12 pt-1">
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300">
            {error}
            <button onClick={() => setError(null)} className="ml-2 font-medium underline">Dismiss</button>
          </div>
        )}

        {data === undefined ? (
          <p className="py-8 text-center text-ink-muted">Loading…</p>
        ) : (
          <TankList tanks={data.tanks} summaries={data.summaries} />
        )}

        <section className="mt-12 flex items-center justify-between border-t border-line pt-4">
          <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">Backup</span>
          <div className="flex gap-2">
            <button onClick={handleExport} className="rounded-xl px-3 py-1.5 text-sm font-medium text-accent hover:bg-surface-muted">
              Export
            </button>
            <button onClick={() => importInput.current?.click()} className="rounded-xl px-3 py-1.5 text-sm font-medium text-accent hover:bg-surface-muted">
              Import
            </button>
          </div>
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
        </section>
      </main>

      {addingTank && (
        <BottomSheet title="New tank" onClose={() => setAddingTank(false)}>
          <TankForm onSubmit={handleCreate} onCancel={() => setAddingTank(false)} />
        </BottomSheet>
      )}
    </>
  );
}
