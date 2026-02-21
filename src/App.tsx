import React, { useState, useEffect } from 'react';
import FilterCleaningForm from './components/FilterCleaningForm';
import FilterCleaningHistory from './components/FilterCleaningHistory';

// Mock data for demonstration
const mockTanks = [
  { id: 1, name: 'Tank A' },
  { id: 2, name: 'Tank B' },
  { id: 3, name: 'Tank C' },
];

const mockHistory = [
  { id: 1, tankId: 1, dateTime: '2023-05-15T10:30:00', comment: 'Regular cleaning' },
  { id: 2, tankId: 1, dateTime: '2023-06-20T14:15:00', comment: 'Deep cleaning' },
  { id: 3, tankId: 2, dateTime: '2023-07-10T09:00:00', comment: 'Filter replacement' },
];

const App: React.FC = () => {
  const [tanks] = useState(mockTanks);
  const [history, setHistory] = useState(mockHistory);

  const handleLogCleaning = (data: { tankId: number; dateTime: string; comment?: string }) => {
    const newEntry = {
      id: history.length + 1,
      tankId: data.tankId,
      dateTime: data.dateTime,
      comment: data.comment,
    };
    setHistory([...history, newEntry]);
  };

  const getHistoryForTank = (tankId: number) => {
    return Promise.resolve(history.filter(entry => entry.tankId === tankId));
  };

  return (
    <div className="App">
      <h1>Filter Cleaning Log</h1>
      <FilterCleaningForm tanks={tanks} onSubmit={handleLogCleaning} />
      <FilterCleaningHistory tanks={tanks} getHistory={getHistoryForTank} />
    </div>
  );
};

export default App;