import React, { useState } from 'react';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';
import type { Tank, WaterType } from '@/types';

export interface TankFormData {
  name: string;
  description: string;
  waterType: WaterType;
}

interface TankFormProps {
  initialValues?: Tank;
  onSubmit: (data: TankFormData) => void;
  onCancel: () => void;
}

const TankForm: React.FC<TankFormProps> = ({ initialValues, onSubmit, onCancel }) => {
  const [name, setName] = useState(initialValues?.name || '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [waterType, setWaterType] = useState<WaterType>(initialValues?.waterType ?? 'Fresh');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    onSubmit({
      name: name.trim(),
      description,
      waterType,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="waterType" className={labelClass}>
          Water Type
        </label>
        <select
          id="waterType"
          value={waterType}
          onChange={(e) => setWaterType(e.target.value as WaterType)}
          className={inputClass}
          required
        >
          <option value="Fresh">Fresh</option>
          <option value="Brackish">Brackish</option>
          <option value="Salt">Salt</option>
        </select>
      </div>

      <FormButtons submitLabel={initialValues ? 'Update Tank' : 'Create Tank'} onCancel={onCancel} />
    </form>
  );
};

export default TankForm;