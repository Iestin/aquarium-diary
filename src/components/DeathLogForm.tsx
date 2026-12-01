import React, { useState } from 'react';
import type { DeathEvent } from '@/types';
import { nowLocalInputValue, toLocalInputValue } from '@/dates';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

export interface DeathLogFormData {
  speciesName: string;
  count: number;
  diedAt: string;
  description: string;
}

interface DeathLogFormProps {
  /** Livestock names in this tank, offered as suggestions. */
  knownSpecies: string[];
  /** Existing entry to edit; omit to log a new one. */
  initialValues?: DeathEvent;
  onSubmit: (data: DeathLogFormData) => void;
  onCancel: () => void;
}

export default function DeathLogForm({ knownSpecies, initialValues, onSubmit, onCancel }: DeathLogFormProps) {
  const [speciesName, setSpeciesName] = useState(initialValues?.speciesName ?? '');
  const [count, setCount] = useState(initialValues?.count.toString() ?? '1');
  const [diedAt, setDiedAt] = useState(initialValues ? toLocalInputValue(initialValues.createdAt) : nowLocalInputValue());
  const [description, setDescription] = useState(initialValues?.description ?? '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!speciesName.trim() || Number(count) < 1) return;
    onSubmit({ speciesName: speciesName.trim(), count: Number(count), diedAt, description });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="speciesName" className={labelClass}>Species</label>
        <input
          id="speciesName"
          list="known-species"
          value={speciesName}
          onChange={(e) => setSpeciesName(e.target.value)}
          className={inputClass}
          required
        />
        <datalist id="known-species">
          {knownSpecies.map((name) => <option key={name} value={name} />)}
        </datalist>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="count" className={labelClass}>Count</label>
          <input type="number" id="count" value={count} onChange={(e) => setCount(e.target.value)} min="1" inputMode="numeric" className={inputClass} required />
          <p className="mt-1 text-xs text-ink-muted">Subtracted from the tank's livestock count.</p>
        </div>
        <div>
          <label htmlFor="diedAt" className={labelClass}>Found</label>
          <input type="datetime-local" id="diedAt" value={diedAt} onChange={(e) => setDiedAt(e.target.value)} className={inputClass} required />
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Notes</label>
        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputClass} />
      </div>

      <FormButtons submitLabel={initialValues ? 'Save' : 'Log Death'} onCancel={onCancel} />
    </form>
  );
}
