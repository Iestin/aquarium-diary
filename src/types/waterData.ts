export type WaterParameter = 'pH' | 'temperature' | 'salinity' | 'oxygen';

export interface WaterDataPoint {
  timestamp: string;
  value: number;
}

export interface WaterDataResponse {
  tankId: string;
  parameter: WaterParameter;
  dataPoints: WaterDataPoint[];
}