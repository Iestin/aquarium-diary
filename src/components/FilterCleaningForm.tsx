import React, { useState } from 'react';
import type { FilterCleaning } from '@/types';
import { nowLocalInputValue, toLocalInputValue } from '@/dates';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

export interface FilterCleaningFormData {
  cleanedAt: string;
  filterName: string;
  comment: string;
}

interface FilterCleaningFormProps {
  /** Filter names used before, offered as suggestions. */
  knownFilters: string[];
  /** Existing entry to edit; omit to log a new one. */
  initialValues?: FilterCleaning;
  onSubmit: (data: FilterCleaningFormData) => void;
  onCancel: () => void;
}

export default function FilterCleaningForm({ knownFilters, initialValues, onSubmit, onCancel }: FilterCleaningFormProps) {
  const [cleanedAt, setCleanedAt] = useState(initialValues ? toLocalInputValue(initialValues.cleanedAt) : nowLocalInputValue());
  const [filterName, setFilterName] = useState(initialValues ? (initialValues.filterName ?? '') : (knownFilters[0] ?? ''));
  const [comment, setComment] = useState(initialValues?.comment ?? '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ cleanedAt, filterName: filterName.trim(), comment });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="filterName" className={labelClass}>Filter (optional)</label>
        <input
          id="filterName"
          list="known-filters"
          value={filterName}
          onChange={(e) => setFilterName(e.target.value)}
          placeholder="e.g. Canister"
          className={inputClass}
        />
        <datalist id="known-filters">
          {knownFilters.map((name) => <option key={name} value={name} />)}
        </datalist>
      </div>

      <div>
        <label htmlFor="cleanedAt" className={labelClass}>Date &amp; Time</label>
        <input type="datetime-local" id="cleanedAt" value={cleanedAt} onChange={(e) => setCleanedAt(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="comment" className={labelClass}>What was done?</label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          placeholder="e.g. rinsed sponges in tank water, replaced floss"
          className={inputClass}
        />
      </div>

      <FormButtons submitLabel={initialValues ? 'Save' : 'Log Cleaning'} onCancel={onCancel} />
    </form>
  );
}
