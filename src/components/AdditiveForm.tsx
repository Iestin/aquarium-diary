import React, { useState } from 'react';
import type { AdditiveDose } from '@/types';
import { nowLocalInputValue, toLocalInputValue } from '@/db';
import { inputClass, labelClass } from './formStyles';
import FormButtons from './FormButtons';

export const ADDITIVE_UNITS = ['ml', 'drops', 'g', 'tablets', 'capsules'];

export interface AdditiveFormData {
  product: string;
  amount: number;
  unit: string;
  dosedAt: string;
  comment: string;
}

interface AdditiveFormProps {
  /** Products dosed before, offered as suggestions. */
  knownProducts: string[];
  /** Existing entry to edit; omit to log a new one. */
  initialValues?: AdditiveDose;
  onSubmit: (data: AdditiveFormData) => void;
  onCancel: () => void;
}

export default function AdditiveForm({ knownProducts, initialValues, onSubmit, onCancel }: AdditiveFormProps) {
  const [product, setProduct] = useState(initialValues?.product ?? '');
  const [amount, setAmount] = useState(initialValues?.amount.toString() ?? '');
  const [unit, setUnit] = useState(initialValues?.unit ?? ADDITIVE_UNITS[0]);
  const [dosedAt, setDosedAt] = useState(initialValues ? toLocalInputValue(initialValues.dosedAt) : nowLocalInputValue());
  const [comment, setComment] = useState(initialValues?.comment ?? '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product.trim() || !amount) return;
    onSubmit({ product: product.trim(), amount: Number(amount), unit, dosedAt, comment });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="product" className={labelClass}>Product</label>
        <input
          id="product"
          list="known-products"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder="e.g. Seachem Prime"
          className={inputClass}
          required
        />
        <datalist id="known-products">
          {knownProducts.map((name) => <option key={name} value={name} />)}
        </datalist>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="amount" className={labelClass}>Amount</label>
          <input
            type="number"
            id="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            step="any"
            min="0"
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="unit" className={labelClass}>Unit</label>
          <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)} className={inputClass}>
            {ADDITIVE_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="dosedAt" className={labelClass}>Date &amp; Time</label>
        <input type="datetime-local" id="dosedAt" value={dosedAt} onChange={(e) => setDosedAt(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="comment" className={labelClass}>Comment</label>
        <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className={inputClass} />
      </div>

      <FormButtons submitLabel={initialValues ? 'Save' : 'Log Dose'} onCancel={onCancel} />
    </form>
  );
}
