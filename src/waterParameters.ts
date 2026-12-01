import { WATER_PARAMETER_KEYS, type WaterParameterKey, type WaterType } from './types';

export const PARAMETERS_BY_WATER_TYPE: Record<WaterType, WaterParameterKey[]> = {
  Fresh: ['ph', 'ammonia', 'nitrite', 'nitrate', 'gh', 'kh', 'temperature'],
  Salt: ['ph', 'ammonia', 'nitrite', 'nitrate', 'salinity', 'calcium', 'alkalinity', 'magnesium', 'temperature'],
  Brackish: ['ph', 'ammonia', 'nitrite', 'nitrate', 'salinity', 'gh', 'kh', 'temperature'],
};

/** `short` is for tight spaces (cards, timeline lines): chemical formulas where aquarists use them. */
export const PARAMETER_INFO: Record<WaterParameterKey, { label: string; short: string; unit: string }> = {
  ph: { label: 'pH', short: 'pH', unit: '' },
  ammonia: { label: 'Ammonia', short: 'NH₃', unit: 'ppm' },
  nitrite: { label: 'Nitrite', short: 'NO₂', unit: 'ppm' },
  nitrate: { label: 'Nitrate', short: 'NO₃', unit: 'ppm' },
  gh: { label: 'GH', short: 'GH', unit: 'dGH' },
  kh: { label: 'KH', short: 'KH', unit: 'dKH' },
  temperature: { label: 'Temperature', short: 'Temp', unit: '°C' },
  salinity: { label: 'Salinity', short: 'Salinity', unit: 'ppt' },
  calcium: { label: 'Calcium', short: 'Ca', unit: 'ppm' },
  alkalinity: { label: 'Alkalinity', short: 'Alk', unit: 'dKH' },
  magnesium: { label: 'Magnesium', short: 'Mg', unit: 'ppm' },
};

/** "NO₃ 18 ppm", "pH 7.2" */
export function formatParameterShort(key: WaterParameterKey, value: number): string {
  const { short, unit } = PARAMETER_INFO[key];
  // Non-breaking spaces (\u00a0) keep "NO₃ 18 ppm" together when a line wraps.
  return `${short}\u00a0${value}${unit && unit !== '°C' ? `\u00a0${unit}` : unit}`;
}

/** Converts a water-test form's strings to numbers, dropping fields left blank. */
export function parseWaterParameterFields(fields: Record<string, string>): Partial<Record<WaterParameterKey, number>> {
  const parsed: Partial<Record<WaterParameterKey, number>> = {};
  for (const key of WATER_PARAMETER_KEYS) {
    const raw = fields[key]?.trim();
    if (raw) parsed[key] = Number(raw);
  }
  return parsed;
}

