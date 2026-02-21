import React from 'react';
import { LogEntry } from '../types/log-entry';

interface LogEntryDetailProps {
  logEntry: LogEntry;
}

const LogEntryDetail: React.FC<LogEntryDetailProps> = ({ logEntry }) => {
  return (
    <div>
      <h2>{logEntry.type}</h2>
      <p><strong>Date:</strong> {logEntry.date.toISOString()}</p>
      <p><strong>Summary:</strong> {logEntry.summary}</p>
      {/* Add more detailed information fields here based on log type */}
    </div>
  );
};

export default LogEntryDetail;