import React, { useState, useEffect } from 'react';

interface Tank {
  id: number;
  name: string;
}

interface Livestock {
  id: number;
  name: string;
  tankId: number;
}

interface FormData {
  tankId: number | '';
  livestockName: string;
  count: number | '';
  dateTime: string;
  comment: string;
}

const LivestockAdditionForm: React.FC = () => {
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [livestockOptions, setLivestockOptions] = useState<string[]>([]);
  const [formData, setFormData] = useState<FormData>({
    tankId: '',
    livestockName: '',
    count: '',
    dateTime: new Date().toISOString().slice(0, 16),
    comment: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate fetching tanks
    const fetchTanks = async () => {
      try {
        const response = await fetch('/api/tanks');
        const data = await response.json();
        setTanks(data);
      } catch (err) {
        setError('Failed to load tanks');
      }
    };

    // Simulate fetching existing livestock for autocomplete
    const fetchLivestock = async () => {
      try {
        const response = await fetch('/api/livestock');
        const data = await response.json();
        const names = data.map((item: Livestock) => item.name);
        setLivestockOptions([...new Set(names)]);
      } catch (err) {
        setError('Failed to load livestock options');
      }
    };

    fetchTanks();
    fetchLivestock();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'count' ? (value === '' ? '' : Number(value)) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.tankId || !formData.livestockName || formData.count === '') {
      setError('All required fields must be filled');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/livestock/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tankId: formData.tankId,
          livestockName: formData.livestockName,
          count: formData.count,
          dateTime: formData.dateTime,
          comment: formData.comment,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add livestock');
      }

      // Reset form after successful submission
      setFormData({
        tankId: '',
        livestockName: '',
        count: '',
        dateTime: new Date().toISOString().slice(0, 16),
        comment: '',
      });
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Tank:</label>
        <select name="tankId" value={formData.tankId} onChange={handleChange} required>
          <option value="">Select a tank</option>
          {tanks.map(tank => (
            <option key={tank.id} value={tank.id}>{tank.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label>Livestock Name:</label>
        <input
          type="text"
          name="livestockName"
          value={formData.livestockName}
          onChange={handleChange}
          list="livestock-options"
          required
        />
        <datalist id="livestock-options">
          {livestockOptions.map((name, index) => (
            <option key={index} value={name} />
          ))}
        </datalist>
      </div>

      <div>
        <label>Count:</label>
        <input
          type="number"
          name="count"
          value={formData.count}
          onChange={handleChange}
          min="1"
          required
        />
      </div>

      <div>
        <label>Date/Time:</label>
        <input
          type="datetime-local"
          name="dateTime"
          value={formData.dateTime}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label>Comment/Notes:</label>
        <textarea
          name="comment"
          value={formData.comment}
          onChange={handleChange}
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Adding...' : 'Add Livestock'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
};

export default LivestockAdditionForm;