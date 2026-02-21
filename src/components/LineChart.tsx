import React from 'react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { WaterParameterData, ChartOptions } from '../types/chart';

interface Props {
  data: WaterParameterData[];
  options: ChartOptions;
}

const LineChart: React.FC<Props> = ({ data, options }) => {
  const { selectedParams, dateRange } = options;

  // Filter data based on the selected parameters and date range
  const filteredData = data.filter(entry => 
    entry.date >= new Date(dateRange.start) && entry.date <= new Date(dateRange.end)
  ).map(entry => ({
    ...entry,
    time: entry.date.toISOString().split('T')[1].substring(0, 5),
  }));

  // Dynamically generate Line components based on selected parameters
  const lines = selectedParams.map(param => (
    <Line key={param} type="monotone" dataKey={param} stroke={`#${Math.floor(Math.random()*16777215).toString(16)}`} activeDot={{ r: 8 }} />
  ));

  return (
    <RechartsLineChart width={800} height={400} data={filteredData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="time" label={{ value: 'Time', angle: -90, position: 'left' }} />
      <YAxis label={{ value: 'Value', angle: 0, position: 'top' }} />
      <Tooltip />
      <Legend verticalAlign="top" height={36} wrapperStyle={{ lineHeight: '40px' }} />
      {lines}
    </RechartsLineChart>
  );
};

export default LineChart;