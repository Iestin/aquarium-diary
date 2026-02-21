import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import moment from 'moment';

interface AdditiveLogEntry {
  tankId: string;
  additiveName: string;
  amount?: string;
  dateTime: Date;
  comment?: string;
}

const AdditiveHistoryView: React.FC<{ tankId: string }> = ({ tankId }) => {
  const [additiveLogs, setAdditiveLogs] = useState<AdditiveLogEntry[]>([]);
  const allAdditiveLogs = useSelector((state: RootState) => state.additives.logs);

  useEffect(() => {
    const logsForTank = allAdditiveLogs.filter(log => log.tankId === tankId);
    setAdditiveLogs(logsForTank.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime()));
  }, [allAdditiveLogs, tankId]);

  return (
    <div>
      <h2>Additive History for Tank {tankId}</h2>
      <table>
        <thead>
          <tr>
            <th>Date/Time</th>
            <th>Additive Name</th>
            <th>Amount/Dosage</th>
            <th>Comment/Notes</th>
          </tr>
        </thead>
        <tbody>
          {additiveLogs.map((log, index) => (
            <tr key={index}>
              <td>{moment(log.dateTime).format('YYYY-MM-DD HH:mm:ss')}</td>
              <td>{log.additiveName}</td>
              <td>{log.amount || 'N/A'}</td>
              <td>{log.comment || 'No notes'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdditiveHistoryView;