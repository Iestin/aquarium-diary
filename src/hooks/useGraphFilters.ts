import { useState } from 'react';
import { WaterParameter, DateRange } from '../types/chart';

const useGraphFilters = () => {
  const [selectedParameters, setSelectedParameters] = useState<WaterParameter[]>(['pH', 'temperature']);
  const [dateRange, setDateRange] = useState<DateRange>('last_7_days');

  const handleParameterChange = (parameter: WaterParameter) => {
    setSelectedParameters((prevParams) =>
      prevParams.includes(parameter)
        ? prevParams.filter((param) => param !== parameter)
        : [...prevParams, parameter]
    );
  };

  const handleDateRangeChange = (range: DateRange) => {
    setDateRange(range);
  };

  return { selectedParameters, dateRange, handleParameterChange, handleDateRangeChange };
};

export default useGraphFilters;