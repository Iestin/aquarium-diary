import type { WaterParameterKey, WaterType } from './types';

export const PARAMETERS_BY_WATER_TYPE: Record<WaterType, WaterParameterKey[]> = {
  Fresh: ['ph', 'ammonia', 'nitrite', 'nitrate', 'gh', 'kh', 'temperature'],
  Salt: ['ph', 'ammonia', 'nitrite', 'nitrate', 'salinity', 'calcium', 'alkalinity', 'magnesium', 'temperature'],
  Brackish: ['ph', 'ammonia', 'nitrite', 'nitrate', 'salinity', 'gh', 'kh', 'temperature'],
};

export const PARAMETER_INFO: Record<WaterParameterKey, { label: string; unit: string }> = {
  ph: { label: 'pH', unit: '' },
  ammonia: { label: 'Ammonia', unit: 'ppm' },
  nitrite: { label: 'Nitrite', unit: 'ppm' },
  nitrate: { label: 'Nitrate', unit: 'ppm' },
  gh: { label: 'GH', unit: 'dGH' },
  kh: { label: 'KH', unit: 'dKH' },
  temperature: { label: 'Temperature', unit: '°C' },
  salinity: { label: 'Salinity', unit: 'ppt' },
  calcium: { label: 'Calcium', unit: 'ppm' },
  alkalinity: { label: 'Alkalinity', unit: 'dKH' },
  magnesium: { label: 'Magnesium', unit: 'ppm' },
};

/** "Nitrate: 10 ppm", "pH: 7.2" */
export function formatParameter(key: WaterParameterKey, value: number): string {
  const { label, unit } = PARAMETER_INFO[key];
  return `${label}: ${value}${unit ? ` ${unit}` : ''}`;
}
