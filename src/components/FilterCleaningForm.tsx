import React, { useState } from 'react';
import { nowLocalInputValue } from '@/db';
import { cancelButtonClass, inputClass, labelClass, submitButtonClass } from './formStyles';

export interface FilterCleaningFormData {
  cleanedAt: string;
  filterName: string;
  comment: string;
}

interface FilterCleaningFormProps {
  /** Filter names used before, offered as suggestions. */
  knownFilters: string[];
  onSubmit: (data: FilterCleaningFormData) => void;
  onCancel: () => void;
}

export default function FilterCleaningForm({ knownFilters, onSubmit, onCancel }: FilterCleaningFormProps) {
  const [cleanedAt, setCleanedAt] = useState(nowLocalInputValue());
  const [filterName, setFilterName] = useState(knownFilters[0] ?? '');
  const [comment, setComment] = useState('');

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

      <div className="flex justify-end space-x-3">
        <button type="button" onClick={onCancel} className={cancelButtonClass}>Cancel</button>
        <button type="submit" className={submitButtonClass}>Log Cleaning</button>
      </div>
    </form>
  );
}
