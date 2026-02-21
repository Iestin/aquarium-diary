import React from 'react';
import { useParams } from 'next/navigation';
import { fetchLogEntryById } from '../../api/log-entries'; // Assuming an API call to get log entry by ID

const LogPage: React.FC = () => {
  const { id, logId } = useParams();
  const [logEntry, setLogEntry] = React.useState<LogEntry | null>(null);

  React.useEffect(() => {
    const fetchLog = async () => {
      try {
        const entry = await fetchLogEntryById(logId as string);
        setLogEntry(entry);
      } catch (error) {
        console.error('Failed to fetch log entry:', error);
      }
    };

    fetchLog();
  }, [logId]);

  if (!logEntry) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Log Entry Details</h1>
      {/* Render the LogEntryDetail component with the fetched log entry */}
      <LogEntryDetail logEntry={logEntry} />
    </div>
  );
};

export default LogPage;