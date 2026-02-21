import React from 'react';
import { WaterParameter, DateRange } from '../types/chart';
import useGraphFilters from '../hooks/useGraphFilters';

const GraphControls: React.FC = () => {
  const { selectedParameters, dateRange, handleParameterChange, handleDateRangeChange } = useGraphFilters();

  const parameters: WaterParameter[] = ['pH', 'temperature', 'turbidity', 'conductivity'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <h3>Select Parameters</h3>
      <div>
        {parameters.map((param) => (
          <label key={param}>
            <input
              type="checkbox"
              checked={selectedParameters.includes(param)}
              onChange={() => handleParameterChange(param)}
            />
            {param}
          </label>
        ))}
      </div>

      <h3>Select Date Range</h3>
      <select value={dateRange} onChange={(e) => handleDateRangeChange(e.target.value as DateRange)}>
        <option value="last_7_days">Last 7 Days</option>
        <option value="last_30_days">Last 30 Days</option>
        <option value="last_90_days">Last 90 Days</option>
        <option value="all_time">All Time</option>
      </select>
    </div>
  );
};

export default GraphControls;