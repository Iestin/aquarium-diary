import React, { useState } from 'react';

type TankLogFiltersProps = {
  onFilterChange: (filter: LogEntry['type'] | null) => void;
};

const TankLogFilters: React.FC<TankLogFiltersProps> = ({ onFilterChange }) => {
  const [filter, setFilter] = useState<LogEntry['type'] | null>(null);

  const handleFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value as LogEntry['type'] | '';
    onFilterChange(selectedValue === '' ? null : selectedValue);
  };

  return (
    <div>
      <label htmlFor="logTypeFilter">Filter by log type:</label>
      <select id="logTypeFilter" value={filter || ''} onChange={handleFilterChange}>
        <option value="">All</option>
        <option value="waterParameters">Water Parameters</option>
        <option value="deaths">Deaths</option>
        <option value="additions">Additions</option>
        <option value="waterChanges">Water Changes</option>
        <option value="filterCleanings">Filter Cleanings</option>
        <option value="additives">Additives</option>
      </select>
    </div>
  );
};

export default TankLogFilters;