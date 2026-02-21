import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface WaterParameter {
  timestamp: string;
  temperature: number | null;
  ph: number | null;
  dissolvedOxygen: number | null;
  turbidity: number | null;
}

interface TankData {
  tankId: string;
  parameters: WaterParameter[];
}

const WaterParameterChart: React.FC<{ data: TankData[] }> = ({ data }) => {
  const [selectedParameters, setSelectedParameters] = useState<string[]>(['temperature', 'ph']);
  const [dateRange, setDateRange] = useState<string>('30days');
  const [filteredData, setFilteredData] = useState<TankData[]>([]);

  const parameterOptions = [
    { id: 'temperature', label: 'Temperature (°C)' },
    { id: 'ph', label: 'pH' },
    { id: 'dissolvedOxygen', label: 'Dissolved Oxygen (mg/L)' },
    { id: 'turbidity', label: 'Turbidity (NTU)' }
  ];

  const dateRangeOptions = [
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: '90days', label: 'Last 90 Days' },
    { id: 'all', label: 'All Time' }
  ];

  useEffect(() => {
    let result = [...data];

    if (dateRange !== 'all') {
      const now = new Date();
      let cutoffDate = new Date(now);
      
      switch (dateRange) {
        case '7days':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case '30days':
          cutoffDate.setDate(now.getDate() - 30);
          break;
        case '90days':
          cutoffDate.setDate(now.getDate() - 90);
          break;
        default:
          break;
      }

      result = result.map(tank => ({
        ...tank,
        parameters: tank.parameters.filter(param => 
          new Date(param.timestamp) >= cutoffDate
        )
      }));
    }

    setFilteredData(result);
  }, [data, dateRange]);

  const handleParameterToggle = (parameterId: string) => {
    setSelectedParameters(prev => 
      prev.includes(parameterId)
        ? prev.filter(id => id !== parameterId)
        : [...prev, parameterId]
    );
  };

  const processData = () => {
    if (filteredData.length === 0) return [];

    // Get all unique timestamps across tanks
    const allTimestamps = new Set<string>();
    filteredData.forEach(tank => {
      tank.parameters.forEach(param => {
        allTimestamps.add(param.timestamp);
      });
    });

    // Sort timestamps
    const sortedTimestamps = Array.from(allTimestamps).sort();

    // Create data points for each tank
    const chartData: any[] = sortedTimestamps.map(timestamp => {
      const point: any = { timestamp };
      
      filteredData.forEach(tank => {
        const tankParam = tank.parameters.find(p => p.timestamp === timestamp);
        if (tankParam) {
          parameterOptions.forEach(option => {
            if (selectedParameters.includes(option.id)) {
              point[option.id] = tankParam[option.id as keyof WaterParameter] ?? null;
            }
          });
        }
      });
      
      return point;
    });

    return chartData;
  };

  const chartData = processData();

  return (
    <div className="water-chart-container">
      <div className="chart-controls">
        <div className="parameter-selector">
          <h4>Parameters:</h4>
          {parameterOptions.map(option => (
            <label key={option.id} className="parameter-checkbox">
              <input
                type="checkbox"
                checked={selectedParameters.includes(option.id)}
                onChange={() => handleParameterToggle(option.id)}
              />
              {option.label}
            </label>
          ))}
        </div>
        
        <div className="date-range-selector">
          <h4>Date Range:</h4>
          {dateRangeOptions.map(option => (
            <button
              key={option.id}
              className={dateRange === option.id ? 'active' : ''}
              onClick={() => setDateRange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip 
              formatter={(value) => [value, 'Value']}
              labelFormatter={(label) => `Date: ${new Date(label).toLocaleDateString()}`}
            />
            <Legend />
            
            {selectedParameters.map(parameter => {
              const option = parameterOptions.find(opt => opt.id === parameter);
              if (!option) return null;
              
              return (
                <Line
                  key={parameter}
                  type="monotone"
                  dataKey={parameter}
                  stroke={getLineColor(parameter)}
                  activeDot={{ r: 8 }}
                  name={option.label}
                  strokeWidth={2}
                  dot={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Helper function to get consistent line colors
const getLineColor = (parameterId: string) => {
  const colors: Record<string, string> = {
    temperature: '#ff6b6b',
    ph: '#4ecdc4',
    dissolvedOxygen: '#45b7d1',
    turbidity: '#96ceb4'
  };
  return colors[parameterId] || '#000000';
};

export default WaterParameterChart;