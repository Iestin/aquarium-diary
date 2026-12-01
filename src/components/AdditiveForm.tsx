import React, { useState } from 'react';
import { nowLocalInputValue } from '@/db';
import { cancelButtonClass, inputClass, labelClass, submitButtonClass } from './formStyles';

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
  onSubmit: (data: AdditiveFormData) => void;
  onCancel: () => void;
}

export default function AdditiveForm({ knownProducts, onSubmit, onCancel }: AdditiveFormProps) {
  const [product, setProduct] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState(ADDITIVE_UNITS[0]);
  const [dosedAt, setDosedAt] = useState(nowLocalInputValue());
  const [comment, setComment] = useState('');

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

      <div className="flex justify-end space-x-3">
        <button type="button" onClick={onCancel} className={cancelButtonClass}>Cancel</button>
        <button type="submit" className={submitButtonClass}>Log Dose</button>
      </div>
    </form>
  );
}
