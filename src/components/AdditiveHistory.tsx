import React from 'react';
import { AdditiveLogEntry } from '../types';

interface AdditiveHistoryProps {
  additives: AdditiveLogEntry[];
  selectedTank: string;
  onTankSelect: (tankName: string) => void;
}

const AdditiveHistory: React.FC<AdditiveHistoryProps> = ({ additives, selectedTank, onTankSelect }) => {
  const filteredAdditives = selectedTank 
    ? additives.filter(a => a.tank === selectedTank)
    : additives;

  const sortedAdditives = [...filteredAdditives].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="additive-history">
      <h2>Additive History</h2>
      {selectedTank && (
        <div>
          <label>Filter by Tank:</label>
          <select 
            value={selectedTank}
            onChange={(e) => onTankSelect(e.target.value)}
          >
            <option value="">All Tanks</option>
            {Array.from(new Set(additives.map(a => a.tank))).map(tank => (
              <option key={tank} value={tank}>{tank}</option>
            ))}
          </select>
        </div>
      )}
      {sortedAdditives.length === 0 ? (
        <p>No additives logged yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Tank</th>
              <th>Additive</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {sortedAdditives.map(additive => (
              <tr key={additive.id}>
                <td>{additive.tank}</td>
                <td>{additive.name}</td>
                <td>{additive.amount || '-'}</td>
                <td>{new Date(additive.date).toLocaleString()}</td>
                <td>{additive.comment || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdditiveHistory;