import React, { useState } from 'react';
import type { Tank, WaterType } from '@/types';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

const WATER_TYPES: WaterType[] = ['Fresh', 'Brackish', 'Salt'];

export interface TankFormData {
  name: string;
  description: string;
  waterType: WaterType;
}

interface TankFormProps {
  /** Existing tank to edit; omit to create a new one. */
  initialValues?: Tank;
  onSubmit: (data: TankFormData) => void;
  onCancel: () => void;
}

export default function TankForm({ initialValues, onSubmit, onCancel }: TankFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [waterType, setWaterType] = useState<WaterType>(initialValues?.waterType ?? 'Fresh');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), description: description.trim(), waterType });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>Name</label>
        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description</label>
        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="e.g. 60L planted" className={inputClass} />
      </div>

      <div>
        <label htmlFor="waterType" className={labelClass}>Water Type</label>
        <select id="waterType" value={waterType} onChange={(e) => setWaterType(e.target.value as WaterType)} className={inputClass}>
          {WATER_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>

      <FormButtons submitLabel={initialValues ? 'Update Tank' : 'Create Tank'} onCancel={onCancel} />
    </form>
  );
}
