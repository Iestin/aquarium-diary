export interface WaterParameterData {
  date: Date;
  temperature?: number;
  pH?: number;
  turbidity?: number;
  // Add more parameters as needed
}

export interface ChartOptions {
  selectedParams: (keyof WaterParameterData)[];
  dateRange: { start: string, end: string };
}