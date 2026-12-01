import React, { useState } from 'react';
import { MEDICAL_TYPES, type MedicalEvent, type MedicalType } from '@/types';
import { nowLocalInputValue, toLocalInputValue } from '@/dates';
import { MEDICAL_TYPE_ICONS, MEDICAL_TYPE_LABELS } from '@/timeline';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

export interface MedicalFormData {
  type: MedicalType;
  occurredAt: string;
  speciesName: string;
  condition: string;
  count: string;
  comment: string;
}

/** Which extra fields each sub-type asks for. `required` = the condition text must be filled in. */
const FIELDS: Record<MedicalType, { condition?: { label: string; placeholder: string; required?: boolean }; count?: string }> = {
  illness: { condition: { label: 'Illness', placeholder: 'e.g. Ich, fin rot, dropsy', required: true }, count: 'How many affected' },
  injury: { condition: { label: 'What happened', placeholder: 'e.g. torn fin' } },
  recovered: { condition: { label: 'Recovered from', placeholder: 'e.g. Ich' } },
  pregnant: {},
  birth: { count: 'How many babies' },
  eggs: { count: 'Roughly how many eggs' },
  molt: {},
  other: { condition: { label: 'What', placeholder: 'e.g. not eating', required: true } },
};

interface MedicalFormProps {
  /** Livestock names in this tank, offered as suggestions. */
  knownSpecies: string[];
  /** Illnesses logged before, offered for "Illness" and "Recovered from". */
  knownConditions: string[];
  /** Existing entry to edit; omit to log a new one. */
  initialValues?: MedicalEvent;
  onSubmit: (data: MedicalFormData) => void;
  onCancel: () => void;
}

export default function MedicalForm({ knownSpecies, knownConditions, initialValues, onSubmit, onCancel }: MedicalFormProps) {
  const [type, setType] = useState<MedicalType>(initialValues?.type ?? 'illness');
  const [speciesName, setSpeciesName] = useState(initialValues?.speciesName ?? '');
  const [condition, setCondition] = useState(initialValues?.condition ?? '');
  const [count, setCount] = useState(initialValues?.count?.toString() ?? '');
  const [occurredAt, setOccurredAt] = useState(initialValues ? toLocalInputValue(initialValues.occurredAt) : nowLocalInputValue());
  const [comment, setComment] = useState(initialValues?.comment ?? '');

  const fields = FIELDS[type];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Drop values the chosen sub-type doesn't use (e.g. left over after switching type).
    onSubmit({
      type,
      occurredAt,
      speciesName: speciesName.trim(),
      condition: fields.condition ? condition.trim() : '',
      count: fields.count ? count : '',
      comment,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset>
        <legend className={labelClass}>Type</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MEDICAL_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              aria-pressed={type === t}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                type === t ? 'border-rose-600 bg-rose-600 text-white' : 'border-line-strong bg-surface text-ink-soft'
              }`}
            >
              {MEDICAL_TYPE_ICONS[t]} {MEDICAL_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="medicalSpecies" className={labelClass}>Species</label>
        <input
          id="medicalSpecies"
          list="medical-known-species"
          value={speciesName}
          onChange={(e) => setSpeciesName(e.target.value)}
          className={inputClass}
        />
        <datalist id="medical-known-species">
          {knownSpecies.map((name) => <option key={name} value={name} />)}
        </datalist>
      </div>

      {fields.condition && (
        <div>
          <label htmlFor="condition" className={labelClass}>{fields.condition.label}</label>
          <input
            id="condition"
            list="known-conditions"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder={fields.condition.placeholder}
            required={fields.condition.required}
            className={inputClass}
          />
          {(type === 'illness' || type === 'recovered') && (
            <datalist id="known-conditions">
              {knownConditions.map((name) => <option key={name} value={name} />)}
            </datalist>
          )}
        </div>
      )}

      {fields.count && (
        <div>
          <label htmlFor="medicalCount" className={labelClass}>{fields.count}</label>
          <input type="number" id="medicalCount" value={count} onChange={(e) => setCount(e.target.value)} min="1" inputMode="numeric" className={inputClass} />
          {type === 'birth' && <p className="mt-1 text-xs text-ink-muted">Added to the species' livestock count.</p>}
        </div>
      )}

      <div>
        <label htmlFor="occurredAt" className={labelClass}>Date &amp; Time</label>
        <input type="datetime-local" id="occurredAt" value={occurredAt} onChange={(e) => setOccurredAt(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="medicalComment" className={labelClass}>Notes</label>
        <textarea
          id="medicalComment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          placeholder={type === 'illness' ? 'Symptoms, treatment…' : undefined}
          className={inputClass}
        />
      </div>

      <FormButtons submitLabel={initialValues ? 'Save' : 'Log'} onCancel={onCancel} />
    </form>
  );
}
