import React, { useState } from 'react';
import { AdditiveLogEntry } from '../types';

interface AdditiveFormProps {
  onSubmit: (additive: Omit<AdditiveLogEntry, 'id'>) => void;
  onTankSelect: (tankName: string) => void;
  selectedTank: string;
}

const AdditiveForm: React.FC<AdditiveFormProps> = ({ onSubmit, onTankSelect, selectedTank }) => {
  const [tank, setTank] = useState(selectedTank);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!tank) {
      setError('Tank is required');
      return;
    }

    if (!name) {
      setError('Additive name is required');
      return;
    }

    setError('');
    onSubmit({
      tank,
      name,
      amount,
      date: new Date().toISOString(),
      comment,
    });

    // Reset form
    setTank('');
    setName('');
    setAmount('');
    setComment('');
  };

  return (
    <form onSubmit={handleSubmit} className="additive-form">
      <h2>Log Additive</h2>
      {error && <div className="error">{error}</div>}
      <div>
        <label>Tank:</label>
        <input
          type="text"
          value={tank}
          onChange={(e) => {
            setTank(e.target.value);
            onTankSelect(e.target.value);
          }}
          required
        />
      </div>
      <div>
        <label>Additive Name:</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Amount/Dosage:</label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>
      <div>
        <label>Comment/Notes:</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
      <button type="submit">Log Additive</button>
    </form>
  );
};

export default AdditiveForm;