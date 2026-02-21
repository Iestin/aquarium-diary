export interface Tank {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LogEntry {
  id: string;
  type: 'water_parameter' | 'death' | 'addition' | 'water_change' | 'filter_cleaning' | 'additive';
  date: string;
  tankId: string;
  summary: string;
  details?: {
    [key: string]: string | number | boolean;
  };
}