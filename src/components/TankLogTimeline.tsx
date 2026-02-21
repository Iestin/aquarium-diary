import React, { useState, useEffect } from 'react';
import { LogEntry, Tank } from '../types';

interface TankLogTimelineProps {
  tank: Tank;
}

const TankLogTimeline: React.FC<TankLogTimelineProps> = ({ tank }) => {
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<LogEntry[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

  useEffect(() => {
    // Simulate fetching log entries for the tank
    const fetchLogEntries = async () => {
      // In a real app, this would be an API call
      const mockEntries: LogEntry[] = [
        {
          id: '1',
          type: 'water_parameter',
          date: '2023-05-15T10:30:00Z',
          tankId: tank.id,
          summary: 'pH: 7.2, Temperature: 24°C',
          details: {
            pH: 7.2,
            temperature: 24,
            ammonia: 0.1,
            nitrite: 0.02,
            nitrate: 15
          }
        },
        {
          id: '2',
          type: 'death',
          date: '2023-05-16T14:15:00Z',
          tankId: tank.id,
          summary: '1 fish died due to infection',
          details: {
            fishName: 'Betta 1',
            cause: 'bacterial infection',
            notes: 'Fish showed signs of fin rot before death'
          }
        },
        {
          id: '3',
          type: 'addition',
          date: '2023-05-17T09:00:00Z',
          tankId: tank.id,
          summary: 'Added 5 new fish',
          details: {
            count: 5,
            species: 'Neon Tetra',
            notes: 'All fish are healthy and acclimated'
          }
        },
        {
          id: '4',
          type: 'water_change',
          date: '2023-05-18T16:45:00Z',
          tankId: tank.id,
          summary: 'Performed 30% water change',
          details: {
            percentage: 30,
            waterTemperature: 24,
            notes: 'Used dechlorinator'
          }
        },
        {
          id: '5',
          type: 'filter_cleaning',
          date: '2023-05-19T11:20:00Z',
          tankId: tank.id,
          summary: 'Cleaned filter media',
          details: {
            filterType: 'Canister filter',
            notes: 'Replaced 20% of filter media'
          }
        },
        {
          id: '6',
          type: 'additive',
          date: '2023-05-20T08:10:00Z',
          tankId: tank.id,
          summary: 'Added pH buffer',
          details: {
            additive: 'pH buffer',
            amount: '2ml',
            notes: 'Adjusted pH from 7.0 to 7.2'
          }
        }
      ];
      
      // Sort entries chronologically (newest first)
      const sortedEntries = [...mockEntries].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      
      setLogEntries(sortedEntries);
      setFilteredEntries(sortedEntries);
    };

    fetchLogEntries();
  }, [tank.id]);

  useEffect(() => {
    if (filterType === 'all') {
      setFilteredEntries(logEntries);
    } else {
      const filtered = logEntries.filter(entry => entry.type === filterType);
      setFilteredEntries(filtered);
    }
  }, [filterType, logEntries]);

  const toggleExpand = (id: string) => {
    setExpandedEntry(expandedEntry === id ? null : id);
  };

  const getLogTypeLabel = (type: string) => {
    switch (type) {
      case 'water_parameter': return 'Water Parameter';
      case 'death': return 'Death';
      case 'addition': return 'Addition';
      case 'water_change': return 'Water Change';
      case 'filter_cleaning': return 'Filter Cleaning';
      case 'additive': return 'Additive';
      default: return type;
    }
  };

  const getLogTypeIcon = (type: string) => {
    switch (type) {
      case 'water_parameter': return '💧';
      case 'death': return '💀';
      case 'addition': return '🐟';
      case 'water_change': return '🔄';
      case 'filter_cleaning': return '🧽';
      case 'additive': return '🧪';
      default: return '📝';
    }
  };

  return (
    <div className="tank-log-timeline">
      <div className="timeline-header">
        <h2>Log Timeline for {tank.name}</h2>
        <div className="filter-controls">
          <label htmlFor="log-type-filter">Filter by type: </label>
          <select 
            id="log-type-filter"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="water_parameter">Water Parameters</option>
            <option value="death">Deaths</option>
            <option value="addition">Additions</option>
            <option value="water_change">Water Changes</option>
            <option value="filter_cleaning">Filter Cleanings</option>
            <option value="additive">Additives</option>
          </select>
        </div>
      </div>

      <div className="timeline-entries">
        {filteredEntries.length === 0 ? (
          <p className="no-entries">No log entries found.</p>
        ) : (
          filteredEntries.map(entry => (
            <div key={entry.id} className="log-entry">
              <div 
                className="entry-header"
                onClick={() => toggleExpand(entry.id)}
              >
                <span className="entry-icon">{getLogTypeIcon(entry.type)}</span>
                <span className="entry-type">{getLogTypeLabel(entry.type)}</span>
                <span className="entry-date">
                  {new Date(entry.date).toLocaleString()}
                </span>
                <span className="entry-summary">{entry.summary}</span>
                <span className="entry-expand-icon">
                  {expandedEntry === entry.id ? '▲' : '▼'}
                </span>
              </div>
              
              {expandedEntry === entry.id && (
                <div className="entry-details">
                  {entry.details && Object.entries(entry.details).map(([key, value]) => (
                    <div key={key} className="detail-row">
                      <span className="detail-label">{key.replace(/_/g, ' ')}</span>
                      <span className="detail-value">{String(value)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TankLogTimeline;