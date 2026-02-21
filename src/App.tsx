import React from 'react';
import TankDetailPage from './components/TankDetailPage';
import { Tank } from './types';

const App: React.FC = () => {
  // Mock tank data
  const mockTank: Tank = {
    id: 'tank-1',
    name: 'Main Tank',
    description: 'My main aquarium setup',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-05-20T00:00:00Z'
  };

  return (
    <div className="App">
      <TankDetailPage tank={mockTank} />
    </div>
  );
};

export default App;