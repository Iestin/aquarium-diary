export type LogEntry = {
  id: string;
  type: 'waterParameters' | 'deaths' | 'additions' | 'waterChanges' | 'filterCleanings' | 'additives';
  date: Date;
  summary: string;
};