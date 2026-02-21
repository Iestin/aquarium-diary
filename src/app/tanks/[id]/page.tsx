'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Tank, Livestock, WaterParameter, DeathEvent, WaterChange } from '@/types';
import LivestockForm, { LivestockFormData } from '@/components/LivestockForm';
import LivestockList from '@/components/LivestockList';
import WaterParameterForm, { WaterParameterFormData } from '@/components/WaterParameterForm';
import WaterParameterList from '@/components/WaterParameterList';
import DeathLogForm from '@/components/DeathLogForm';
import DeathLogList from '@/components/DeathLogList';
import WaterChangeForm from '@/components/WaterChangeForm';
import WaterChangeList from '@/components/WaterChangeList';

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
  const [waterParameters, setWaterParameters] = useState<WaterParameter[]>([]);
  const [deathEvents, setDeathEvents] = useState<DeathEvent[]>([]);
  const [waterChanges, setWaterChanges] = useState<WaterChange[]>([]);

  const [showLivestockForm, setShowLivestockForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Livestock | null>(null);
  const [showWaterParameterForm, setShowWaterParameterForm] = useState(false);
  const [showDeathLogForm, setShowDeathLogForm] = useState(false);
  const [showWaterChangeForm, setShowWaterChangeForm] = useState(false);

  useEffect(() => {
    fetchTankDetails();
  }, []);

  const fetchTankDetails = async () => {
    try {
      const tankResponse = await fetch(`/api/tanks/${tankId}`);
      if (tankResponse.ok) {
        const tankData = await tankResponse.json();
        setTank(tankData);

        const livestockResponse = await fetch(`/api/tanks/${tankId}/livestock`);
        if (livestockResponse.ok) {
          const livestockData = await livestockResponse.json();
          setLivestock(livestockData);
        }

        const waterParameterResponse = await fetch(`/api/tanks/${tankId}/water-parameters`);
        if (waterParameterResponse.ok) {
          const waterParameterData = await waterParameterResponse.json();
          setWaterParameters(waterParameterData);
        }

        const deathEventResponse = await fetch(`/api/tanks/${tankId}/deaths`);
        if (deathEventResponse.ok) {
          const deathEventData = await deathEventResponse.json();
          setDeathEvents(deathEventData);
        }

        const waterChangeResponse = await fetch(`/api/tanks/${tankId}/water-changes`);
        if (waterChangeResponse.ok) {
          const waterChangeData = await waterChangeResponse.json();
          setWaterChanges(waterChangeData);
        }
      }
    } catch (error) {
      console.error('Error fetching tank details:', error);
    }
  };

  const handleLivestockFormSubmit = async (formData: LivestockFormData) => {
    try {
      const response = await fetch(`/api/tanks/${tankId}/livestock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowLivestockForm(false);
        fetchTankDetails();
      }
    } catch (error) {
      console.error('Error adding livestock:', error);
    }
  };

  const handleLivestockUpdate = async (formData: LivestockFormData) => {
    if (!editingItem) return;
    try {
      const response = await fetch(`/api/tanks/${tankId}/livestock/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setEditingItem(null);
        setShowLivestockForm(false);
        fetchTankDetails();
      }
    } catch (error) {
      console.error('Error updating livestock:', error);
    }
  };

  const handleLivestockRemove = async (item: Livestock) => {
    try {
      const response = await fetch(`/api/tanks/${tankId}/livestock/${item.id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchTankDetails();
      }
    } catch (error) {
      console.error('Error removing livestock:', error);
    }
  };

  const handleEdit = (item: Livestock) => {
    setEditingItem(item);
    setShowLivestockForm(true);
  };

  const handleWaterParameterFormSubmit = async (formData: WaterParameterFormData) => {
    try {
      const response = await fetch(`/api/tanks/${tankId}/water-parameters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowWaterParameterForm(false);
        fetchTankDetails();
      }
    } catch (error) {
      console.error('Error adding water parameter:', error);
    }
  };

  const handleDeathLogFormSubmit = async (formData: { speciesName: string; count: number; description?: string }) => {
    try {
      const response = await fetch(`/api/tanks/${tankId}/deaths`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowDeathLogForm(false);
        fetchTankDetails();
      }
    } catch (error) {
      console.error('Error logging death:', error);
    }
  };

  const handleWaterChangeFormSubmit = async (formData: { percentage: string; dateTime: string; comment?: string }) => {
    try {
      const response = await fetch(`/api/tanks/${tankId}/water-changes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowWaterChangeForm(false);
        fetchTankDetails();
      }
    } catch (error) {
      console.error('Error logging water change:', error);
    }
  };

  return (
    <div className="container mx-auto px-4">
      {tank && (
        <div>
          <h1 className={`text-3xl font-bold ${WATER_TYPE_COLORS[tank.waterType]}`}>{tank.name}</h1>
          <p>Water Type: {tank.waterType}</p>

          <button
            onClick={() => { setEditingItem(null); setShowLivestockForm(!showLivestockForm); }}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            {showLivestockForm ? 'Cancel' : 'Add Livestock'}
          </button>
          {showLivestockForm && (
            <LivestockForm
              initialValues={editingItem ?? undefined}
              onSubmit={editingItem ? handleLivestockUpdate : handleLivestockFormSubmit}
              onCancel={() => { setShowLivestockForm(false); setEditingItem(null); }}
            />
          )}

          <h2 className="mt-8 text-xl font-bold">Livestock</h2>
          <LivestockList livestock={livestock} onEdit={handleEdit} onRemove={handleLivestockRemove} />

          <button
            onClick={() => setShowWaterParameterForm(!showWaterParameterForm)}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            {showWaterParameterForm ? 'Cancel' : 'Add Water Parameter'}
          </button>
          {showWaterParameterForm && (
            <WaterParameterForm
              waterType={tank.waterType}
              onSubmit={handleWaterParameterFormSubmit}
              onCancel={() => setShowWaterParameterForm(false)}
            />
          )}

          <h2 className="mt-8 text-xl font-bold">Water Parameters</h2>
          <WaterParameterList entries={waterParameters} />

          <button
            onClick={() => setShowDeathLogForm(!showDeathLogForm)}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            {showDeathLogForm ? 'Cancel' : 'Log Death'}
          </button>
          {showDeathLogForm && (
            <DeathLogForm onSubmit={handleDeathLogFormSubmit} />
          )}

          <h2 className="mt-8 text-xl font-bold">Death Log</h2>
          <DeathLogList events={deathEvents} />

          <button
            onClick={() => setShowWaterChangeForm(!showWaterChangeForm)}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            {showWaterChangeForm ? 'Cancel' : 'Log Water Change'}
          </button>
          {showWaterChangeForm && (
            <WaterChangeForm
              onSubmit={handleWaterChangeFormSubmit}
              onCancel={() => setShowWaterChangeForm(false)}
            />
          )}

          <h2 className="mt-8 text-xl font-bold">Water Changes</h2>
          <WaterChangeList entries={waterChanges} />
        </div>
      )}
    </div>
  );
}
