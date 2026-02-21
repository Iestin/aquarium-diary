import React, { useState } from 'react';

interface FilterCleaningFormProps {
  tanks: { id: number; name: string }[];
  onSubmit: (data: { tankId: number; dateTime: string; comment?: string }) => void;
}

const FilterCleaningForm: React.FC<FilterCleaningFormProps> = ({ tanks, onSubmit }) => {
  const [tankId, setTankId] = useState<number>(0);
  const [dateTime, setDateTime] = useState<string>(new Date().toISOString().slice(0, 16));
  const [comment, setComment] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tankId === 0) {
      alert('Please select a tank');
      return;
    }
    onSubmit({ tankId, dateTime, comment });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Tank:</label>
        <select value={tankId} onChange={(e) => setTankId(Number(e.target.value))} required>
          <option value={0}>Select a tank</option>
          {tanks.map((tank) => (
            <option key={tank.id} value={tank.id}>
              {tank.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label>Date/Time:</label>
        <input
          type="datetime-local"
          value={dateTime}
          onChange={(e) => setDateTime(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Comment:</label>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <button type="submit">Log Cleaning</button>
    </form>
  );
};

export default FilterCleaningForm;