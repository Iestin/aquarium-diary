import React from 'react';
import WaterParameterChart from './components/WaterParameterChart';

// Sample data structure for testing
const sampleData = [
  {
    tankId: 'tank-1',
    parameters: [
      {
        timestamp: '2023-01-01T00:00:00Z',
        temperature: 22.5,
        ph: 7.2,
        dissolvedOxygen: 6.8,
        turbidity: 1.2
      },
      {
        timestamp: '2023-01-02T00:00:00Z',
        temperature: 23.1,
        ph: 7.1,
        dissolvedOxygen: 6.5,
        turbidity: 1.0
      },
      {
        timestamp: '2023-01-03T00:00:00Z',
        temperature: 22.8,
        ph: 7.3,
        dissolvedOxygen: 6.9,
        turbidity: 1.1
      }
    ]
  },
  {
    tankId: 'tank-2',
    parameters: [
      {
        timestamp: '2023-01-01T00:00:00Z',
        temperature: 24.0,
        ph: 7.0,
        dissolvedOxygen: 6.2,
        turbidity: 1.5
      },
      {
        timestamp: '2023-01-02T00:00:00Z',
        temperature: 23.5,
        ph: 7.1,
        dissolvedOxygen: 6.4,
        turbidity: 1.3
      },
      {
        timestamp: '2023-01-03T00:00:00Z',
        temperature: 23.8,
        ph: 7.2,
        dissolvedOxygen: 6.6,
        turbidity: 1.4
      }
    ]
  }
];

function App() {
  return (
    <div className="App">
      <h1>Water Parameter Monitoring</h1>
      <WaterParameterChart data={sampleData} />
    </div>
  );
}

export default App;