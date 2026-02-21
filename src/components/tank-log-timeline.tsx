import React, { useState } from 'react';
import { LogEntry } from '../types/log-entry';

interface TankLogTimelineProps {
  logEntries: LogEntry[];
}

const TankLogTimeline: React.FC<TankLogTimelineProps> = ({ logEntries }) => {
  const [filterType, setFilterType] = useState<string | null>(null);

  const filteredLogEntries = filterType
    ? logEntries.filter(entry => entry.type === filterType)
    : logEntries;

  return (
    <div>
      <div>
        <button onClick={() => setFilterType(null)}>Show All</button>
        <button onClick={() => setFilterType('waterParameters')}>Water Parameters</button>
        <button onClick={() => setFilterType('deaths')}>Deaths</button>
        <button onClick={() => setFilterType('additions')}>Additions</button>
        <button onClick={() => setFilterType('waterChanges')}>Water Changes</button>
        <button onClick={() => setFilterType('filterCleanings')}>Filter Cleanings</button>
        <button onClick={() => setFilterType('additives')}>Additives</button>
      </div>
      <ul>
        {filteredLogEntries.map(entry => (
          <li key={entry.id} onClick={() => console.log(`View details for ${entry.id}`)}>
            <strong>{entry.type}</strong> - {entry.date.toISOString()} - {entry.summary}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TankLogTimeline;