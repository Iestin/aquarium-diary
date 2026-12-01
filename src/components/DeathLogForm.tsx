import React, { useState } from 'react';

export interface DeathLogFormData {
  speciesName: string;
  count: number;
  description?: string;
}

interface DeathLogFormProps {
  onSubmit: (data: DeathLogFormData) => void;
  onCancel: () => void;
}

const DeathLogForm: React.FC<DeathLogFormProps> = ({ onSubmit, onCancel }) => {
  const [speciesName, setSpeciesName] = useState('');
  const [count, setCount] = useState(1);
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!speciesName.trim() || count < 1) return;
    onSubmit({ speciesName, count, description: description || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="speciesName" className="block text-sm font-medium text-gray-700">
          Species Name
        </label>
        <input
          type="text"
          id="speciesName"
          value={speciesName}
          onChange={(e) => setSpeciesName(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label htmlFor="count" className="block text-sm font-medium text-gray-700">
          Count
        </label>
        <input
          type="number"
          id="count"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          min="1"
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Log Death
      </button>
      </div>
    </form>
  );
};

export default DeathLogForm;
