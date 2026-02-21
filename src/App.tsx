import React, { useState, useEffect } from 'react';
import AdditiveForm from './components/AdditiveForm';
import AdditiveHistory from './components/AdditiveHistory';
import { AdditiveLogEntry } from './types';

const App: React.FC = () => {
  const [additives, setAdditives] = useState<AdditiveLogEntry[]>([]);
  const [selectedTank, setSelectedTank] = useState<string>('');

  useEffect(() => {
    const savedAdditives = localStorage.getItem('additiveLogs');
    if (savedAdditives) {
      setAdditives(JSON.parse(savedAdditives));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('additiveLogs', JSON.stringify(additives));
  }, [additives]);

  const handleAddAdditive = (newAdditive: Omit<AdditiveLogEntry, 'id'>) => {
    const additive: AdditiveLogEntry = {
      ...newAdditive,
      id: Date.now().toString(),
    };
    setAdditives(prev => [...prev, additive]);
  };

  const handleTankSelect = (tankName: string) => {
    setSelectedTank(tankName);
  };

  return (
    <div className="app">
      <h1>Additive Log</h1>
      <AdditiveForm
        onSubmit={handleAddAdditive}
        onTankSelect={handleTankSelect}
        selectedTank={selectedTank}
      />
      <AdditiveHistory
        additives={additives}
        selectedTank={selectedTank}
        onTankSelect={handleTankSelect}
      />
    </div>
  );
};

export default App;