import React, { useState } from 'react';
import { WATER_PARAMETER_KEYS, type WaterParameter, type WaterType } from '@/types';
import { nowLocalInputValue, toLocalInputValue } from '@/dates';
import { PARAMETERS_BY_WATER_TYPE, PARAMETER_INFO } from '@/waterParameters';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

export type WaterParameterFormData = { loggedAt: string; comment: string } & Record<string, string>;

interface WaterParameterFormProps {
  waterType: WaterType;
  /** Existing test to edit; omit to log a new one. */
  initialValues?: WaterParameter;
  onSubmit: (data: WaterParameterFormData) => void;
  onCancel: () => void;
}

export default function WaterParameterForm({ waterType, initialValues, onSubmit, onCancel }: WaterParameterFormProps) {
  const [loggedAt, setLoggedAt] = useState(initialValues ? toLocalInputValue(initialValues.loggedAt) : nowLocalInputValue());
  const [comment, setComment] = useState(initialValues?.comment ?? '');
  const [fields, setFields] = useState<Record<string, string>>(() =>
    Object.fromEntries(WATER_PARAMETER_KEYS.map((key) => [key, initialValues?.[key]?.toString() ?? ''])),
  );

  // When editing, also show parameters the test has even if this water type doesn't list them.
  const params = [
    ...PARAMETERS_BY_WATER_TYPE[waterType],
    ...WATER_PARAMETER_KEYS.filter((k) => !PARAMETERS_BY_WATER_TYPE[waterType].includes(k) && fields[k] !== ''),
  ];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ ...fields, loggedAt, comment });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="loggedAt" className={labelClass}>Date &amp; Time</label>
        <input type="datetime-local" id="loggedAt" value={loggedAt} onChange={(e) => setLoggedAt(e.target.value)} className={inputClass} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {params.map((key) => (
          <div key={key}>
            <label htmlFor={`param-${key}`} className={labelClass}>
              {PARAMETER_INFO[key].label}{PARAMETER_INFO[key].unit && ` (${PARAMETER_INFO[key].unit})`}
            </label>
            <input
              type="number"
              id={`param-${key}`}
              value={fields[key]}
              onChange={(e) => setFields((prev) => ({ ...prev, [key]: e.target.value }))}
              step="any"
              min="0"
              inputMode="decimal"
              className={inputClass}
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="comment" className={labelClass}>Comment</label>
        <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className={inputClass} />
      </div>

      <FormButtons submitLabel={initialValues ? 'Save' : 'Save Test'} onCancel={onCancel} />
    </form>
  );
}
