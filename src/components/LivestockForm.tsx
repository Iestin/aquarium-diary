import React, { useState } from 'react';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';
import type { Livestock } from '@/types';

export interface LivestockFormData {
  name: string;
  count: number;
}

interface LivestockFormProps {
  initialValues?: Livestock;
  onSubmit: (data: LivestockFormData) => void;
  onCancel: () => void;
}

const LivestockForm: React.FC<LivestockFormProps> = ({ initialValues, onSubmit, onCancel }) => {
  const [name, setName] = useState(initialValues?.name || '');
  const [count, setCount] = useState(initialValues?.count.toString() || '1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !count) return;

    onSubmit({
      name: name.trim(),
      count: parseInt(count, 10),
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
        <label htmlFor="count" className={labelClass}>
          Count
        </label>
        <input
          type="number"
          id="count"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          min="1"
          className={inputClass}
          required
        />
      </div>

      <FormButtons submitLabel={initialValues ? 'Update Livestock' : 'Add Livestock'} onCancel={onCancel} />
    </form>
  );
};

export default LivestockForm;