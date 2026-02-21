import React, { useState, useEffect } from 'react';

interface FilterCleaningEntry {
  id: number;
  tankId: number;
  dateTime: string;
  comment?: string;
}

interface FilterCleaningHistoryProps {
  tanks: { id: number; name: string }[];
  getHistory: (tankId: number) => Promise<FilterCleaningEntry[]>;
}

const FilterCleaningHistory: React.FC<FilterCleaningHistoryProps> = ({ tanks, getHistory }) => {
  const [selectedTank, setSelectedTank] = useState<number>(0);
  const [history, setHistory] = useState<FilterCleaningEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (selectedTank !== 0) {
      setLoading(true);
      getHistory(selectedTank)
        .then((data) => {
          setHistory(data.sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()));
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
          setHistory([]);
        });
    } else {
      setHistory([]);
    }
  }, [selectedTank, getHistory]);

  return (
    <div>
      <h2>Filter Cleaning History</h2>
      <div>
        <label>Select Tank:</label>
        <select value={selectedTank} onChange={(e) => setSelectedTank(Number(e.target.value))}>
          <option value={0}>All Tanks</option>
          {tanks.map((tank) => (
            <option key={tank.id} value={tank.id}>
              {tank.name}
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : history.length === 0 ? (
        <p>No cleaning history found</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date/Time</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => (
              <tr key={entry.id}>
                <td>{new Date(entry.dateTime).toLocaleString()}</td>
                <td>{entry.comment || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FilterCleaningHistory;