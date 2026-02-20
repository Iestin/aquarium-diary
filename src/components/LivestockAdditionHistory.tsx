import React, { useState, useEffect } from 'react';

interface AdditionLog {
  id: number;
  tankId: number;
  livestockName: string;
  count: number;
  dateTime: string;
  comment: string;
}

const LivestockAdditionHistory: React.FC<{ tankId: number }> = ({ tankId }) => {
  const [logs, setLogs] = useState<AdditionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch(`/api/livestock/logs/${tankId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch logs');
        }
        const data = await response.json();
        setLogs(data);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'An error occurred while fetching logs');
        setLoading(false);
      }
    };

    fetchLogs();
  }, [tankId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Addition History for Tank</h3>
      {logs.length === 0 ? (
        <p>No addition logs found for this tank.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date/Time</th>
              <th>Livestock Name</th>
              <th>Count</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td>{new Date(log.dateTime).toLocaleString()}</td>
                <td>{log.livestockName}</td>
                <td>{log.count}</td>
                <td>{log.comment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default LivestockAdditionHistory;