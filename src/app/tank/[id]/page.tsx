import React, { useState } from 'react';
import Link from 'next/link';
import TankLogFilters from '../../components/tank-log-filters';
import type { Tank } from '../../../types/tank';
import type { LogEntry } from '../../../types/log-entry';

type TankPageProps = {
  params: {
    id: string;
  };
};

const TankPage: React.FC<TankPageProps> = ({ params }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<LogEntry['type'] | null>(null);

  // Simulated fetch logs function
  const fetchLogs = async (tankId: string) => {
    // This should be replaced with actual API call to fetch logs for the tank
    const mockLogs: LogEntry[] = [
      { id: '1', type: 'waterParameters', date: new Date(), summaryInfo: 'pH 7.2, ammonia 0 ppm' },
      { id: '2', type: 'deaths', date: new Date(), summaryInfo: '2 fish died' },
      { id: '3', type: 'additions', date: new Date(), summaryInfo: '10ml of medication' },
    ];
    setLogs(mockLogs);
  };

  React.useEffect(() => {
    fetchLogs(params.id);
  }, [params.id]);

  const filteredLogs = filter ? logs.filter(log => log.type === filter) : logs;

  return (
    <div>
      <h1>Tank Detail - {params.id}</h1>
      <TankLogFilters onFilterChange={setFilter} />
      <ul>
        {filteredLogs.map(log => (
          <li key={log.id}>
            <Link href={`/tank/${params.id}/log/${log.id}`}>
              <a>
                <strong>{log.type.charAt(0).toUpperCase() + log.type.slice(1)}</strong> - {log.date.toDateString()} - {log.summaryInfo}
              </a>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TankPage;