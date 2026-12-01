import React, { useState } from 'react';
import type { WaterChange } from '@/types';
import { nowLocalInputValue, toLocalInputValue } from '@/dates';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

export interface WaterChangeFormData {
  percentage: number;
  dateTime: string;
  comment: string;
}

interface WaterChangeFormProps {
  /** Existing water change to edit; omit to log a new one. */
  initialValues?: WaterChange;
  onSubmit: (data: WaterChangeFormData) => void;
  onCancel: () => void;
}

export default function WaterChangeForm({ initialValues, onSubmit, onCancel }: WaterChangeFormProps) {
  const [percentage, setPercentage] = useState(initialValues?.percentage.toString() ?? '');
  const [dateTime, setDateTime] = useState(initialValues ? toLocalInputValue(initialValues.dateTime) : nowLocalInputValue());
  const [comment, setComment] = useState(initialValues?.comment ?? '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ percentage: Number(percentage), dateTime, comment });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="percentage" className={labelClass}>Percentage of Water Changed</label>
        <input
          type="number"
          id="percentage"
          value={percentage}
          onChange={(e) => setPercentage(e.target.value)}
          min="1"
          max="100"
          inputMode="numeric"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="dateTime" className={labelClass}>Date &amp; Time</label>
        <input type="datetime-local" id="dateTime" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="comment" className={labelClass}>Comment</label>
        <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className={inputClass} />
      </div>

      <FormButtons submitLabel={initialValues ? 'Save' : 'Log Water Change'} onCancel={onCancel} />
    </form>
  );
}
