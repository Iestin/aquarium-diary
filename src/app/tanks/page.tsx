'use client';

import { useEffect, useState } from 'react';
import { Tank } from '@/types';
import TankForm, { TankFormData } from '@/components/TankForm';
import TankList from '@/components/TankList';
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog';

export default function TanksPage() {
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingTank, setEditingTank] = useState<Tank | null>(null);
  const [deletingTank, setDeletingTank] = useState<Tank | null>(null);

  useEffect(() => {
    fetchTanks();
  }, []);

  async function fetchTanks() {
    try {
      const res = await fetch('/api/tanks');
      if (!res.ok) throw new Error('Failed to fetch tanks');
      const data: Tank[] = await res.json();
      setTanks(data);
    } catch (err) {
      setError('Could not load tanks. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(formData: TankFormData) {
    const res = await fetch('/api/tanks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to create tank');
      return;
    }

    const created: Tank = await res.json();
    setTanks((prev) => [...prev, created]);
    setShowForm(false);
  }

  async function handleUpdate(formData: TankFormData) {
    if (!editingTank) return;

    const res = await fetch(`/api/tanks/${editingTank.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to update tank');
      return;
    }

    const updated: Tank = await res.json();
    setTanks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setEditingTank(null);
  }

  async function handleDelete() {
    if (!deletingTank) return;

    const res = await fetch(`/api/tanks/${deletingTank.id}`, { method: 'DELETE' });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to delete tank');
      setDeletingTank(null);
      return;
    }

    setTanks((prev) => prev.filter((t) => t.id !== deletingTank.id));
    setDeletingTank(null);
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Tanks</h1>
        {!showForm && !editingTank && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add Tank
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {(showForm || editingTank) && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-800">
            {editingTank ? 'Edit Tank' : 'New Tank'}
          </h2>
          <TankForm
            initialValues={editingTank ?? undefined}
            onSubmit={editingTank ? handleUpdate : handleCreate}
            onCancel={() => {
              setShowForm(false);
              setEditingTank(null);
            }}
          />
        </div>
      )}

      {loading ? (
        <p className="text-center text-gray-500">Loading tanks…</p>
      ) : (
        <TankList
          tanks={tanks}
          onEdit={(tank) => {
            setEditingTank(tank);
            setShowForm(false);
          }}
          onDelete={(tank) => setDeletingTank(tank)}
        />
      )}

      {deletingTank && (
        <DeleteConfirmDialog
          tankName={deletingTank.name}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTank(null)}
        />
      )}
    </main>
  );
}
