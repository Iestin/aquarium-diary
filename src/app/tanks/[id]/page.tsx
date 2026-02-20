'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Tank, Livestock, WaterParameter } from '@/types';
import LivestockForm, { LivestockFormData } from '@/components/LivestockForm';
import LivestockList from '@/components/LivestockList';
import WaterParameterForm, { WaterParameterFormData } from '@/components/WaterParameterForm';
import WaterParameterList from '@/components/WaterParameterList';

const WATER_TYPE_COLORS: Record<string, string> = {
  Fresh: 'bg-green-100 text-green-800',
  Brackish: 'bg-yellow-100 text-yellow-800',
  Salt: 'bg-blue-100 text-blue-800',
};

export default function TankDetailPage() {
  const params = useParams();
  const tankId = params.id as string;

  const [tank, setTank] = useState<Tank | null>(null);
  const [livestock, setLivestock] = useState<Livestock[]>([]);
  const [waterParams, setWaterParams] = useState<WaterParameter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Livestock | null>(null);
  const [showWaterForm, setShowWaterForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, [tankId]);

  async function fetchData() {
    try {
      const [tankRes, livestockRes, waterRes] = await Promise.all([
        fetch(`/api/tanks/${tankId}`),
        fetch(`/api/tanks/${tankId}/livestock`),
        fetch(`/api/tanks/${tankId}/water-parameters`),
      ]);

      if (!tankRes.ok) {
        setError('Tank not found');
        return;
      }

      const tankData: Tank = await tankRes.json();
      const livestockData: Livestock[] = livestockRes.ok ? await livestockRes.json() : [];
      const waterData: WaterParameter[] = waterRes.ok ? await waterRes.json() : [];

      setTank(tankData);
      setLivestock(livestockData);
      setWaterParams(waterData);
    } catch {
      setError('Failed to load tank data');
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(formData: LivestockFormData) {
    const res = await fetch(`/api/tanks/${tankId}/livestock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to add livestock');
      return;
    }

    const result: Livestock = await res.json();
    setLivestock((prev) => {
      const existing = prev.find((l) => l.id === result.id);
      if (existing) {
        return prev.map((l) => (l.id === result.id ? result : l));
      }
      return [...prev, result];
    });
    setShowForm(false);
  }

  async function handleUpdate(formData: LivestockFormData) {
    if (!editingItem) return;

    const res = await fetch(`/api/tanks/${tankId}/livestock/${editingItem.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to update livestock');
      return;
    }

    const updated: Livestock = await res.json();
    setLivestock((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    setEditingItem(null);
  }

  async function handleRemove(item: Livestock) {
    const res = await fetch(`/api/tanks/${tankId}/livestock/${item.id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to remove livestock');
      return;
    }

    setLivestock((prev) => prev.filter((l) => l.id !== item.id));
  }

  async function handleAddWaterParam(formData: WaterParameterFormData) {
    const res = await fetch(`/api/tanks/${tankId}/water-parameters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to save water test');
      return;
    }

    const created: WaterParameter = await res.json();
    setWaterParams((prev) => [created, ...prev]);
    setShowWaterForm(false);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-center text-gray-500">Loading…</p>
      </main>
    );
  }

  if (!tank) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-center text-red-600">{error ?? 'Tank not found'}</p>
        <div className="mt-4 text-center">
          <Link href="/tanks" className="text-blue-600 hover:underline">
            Back to tanks
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Link href="/tanks" className="text-sm text-blue-600 hover:underline">
          ← Back to tanks
        </Link>
      </div>

      <div className="mb-8 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">{tank.name}</h1>
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
              WATER_TYPE_COLORS[tank.waterType] ?? 'bg-gray-100 text-gray-800'
            }`}
          >
            {tank.waterType}
          </span>
        </div>
        {tank.description && (
          <p className="mt-2 text-sm text-gray-600">{tank.description}</p>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Livestock</h2>
        {!showForm && !editingItem && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add Livestock
          </button>
        )}
      </div>

      {(showForm || editingItem) && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-gray-800">
            {editingItem ? 'Edit Livestock' : 'New Livestock'}
          </h3>
          <LivestockForm
            initialValues={editingItem ?? undefined}
            onSubmit={editingItem ? handleUpdate : handleAdd}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        </div>
      )}

      <LivestockList
        livestock={livestock}
        onEdit={(item) => {
          setEditingItem(item);
          setShowForm(false);
        }}
        onRemove={handleRemove}
      />

      <div className="mb-6 mt-10 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Water Tests</h2>
        {!showWaterForm && (
          <button
            onClick={() => setShowWaterForm(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add Water Test
          </button>
        )}
      </div>

      {showWaterForm && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-gray-800">New Water Test</h3>
          <WaterParameterForm
            waterType={tank.waterType}
            onSubmit={handleAddWaterParam}
            onCancel={() => setShowWaterForm(false)}
          />
        </div>
      )}

      <WaterParameterList entries={waterParams} />
    </main>
  );
}
