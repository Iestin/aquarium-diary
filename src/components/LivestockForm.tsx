import React, { useState } from 'react';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';
import type { Livestock } from '@/types';

export interface LivestockFormData {
  name: string;
  count: number;
  countIsEstimate: boolean;
}

interface LivestockFormProps {
  initialValues?: Livestock;
  onSubmit: (data: LivestockFormData) => void;
  onCancel: () => void;
}

export default function LivestockForm({ initialValues, onSubmit, onCancel }: LivestockFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [count, setCount] = useState(initialValues?.count.toString() ?? '1');
  const [isEstimate, setIsEstimate] = useState(initialValues?.countIsEstimate ?? false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !count) return;
    onSubmit({ name: name.trim(), count: parseInt(count, 10), countIsEstimate: isEstimate });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>Name</label>
        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="count" className={labelClass}>{isEstimate ? 'Roughly how many' : 'Count'}</label>
          <div className="flex rounded-[10px] bg-line p-0.5 text-sm" role="group" aria-label="Count type">
            {[
              { estimate: false, label: 'Exact' },
              { estimate: true, label: 'Estimate' },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={isEstimate === option.estimate}
                onClick={() => setIsEstimate(option.estimate)}
                className={`rounded-lg px-3 py-1 font-medium ${
                  isEstimate === option.estimate ? 'bg-surface text-accent shadow-sm' : 'text-ink-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <input
          type="number"
          id="count"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          min="1"
          inputMode="numeric"
          className={inputClass}
          required
        />
        {isEstimate && <p className="mt-1 text-xs text-ink-muted">Shown as ~{count || 'N'}. Handy for snails, shrimp and fry.</p>}
      </div>

      <FormButtons submitLabel={initialValues ? 'Update Livestock' : 'Add Livestock'} onCancel={onCancel} />
    </form>
  );
}
