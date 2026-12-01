// All dates are ISO 8601 strings so a backup is plain JSON.

export type WaterType = 'Fresh' | 'Brackish' | 'Salt';

export interface Tank {
  id?: number;
  name: string;
  description?: string;
  waterType: WaterType;
}

export interface Livestock {
  id?: number;
  tankId: number;
  name: string;
  count: number;
  /** True when `count` is a rough guess (snails, shrimp…). Missing = exact. */
  countIsEstimate?: boolean;
  createdAt: string;
}

export const WATER_PARAMETER_KEYS = [
  'ph', 'temperature', 'ammonia', 'nitrite', 'nitrate', 'gh', 'kh',
  'salinity', 'calcium', 'alkalinity', 'magnesium',
] as const;

export type WaterParameterKey = (typeof WATER_PARAMETER_KEYS)[number];

export type WaterParameter = {
  id?: number;
  tankId: number;
  loggedAt: string;
  comment?: string;
} & Partial<Record<WaterParameterKey, number>>;

export interface DeathEvent {
  id?: number;
  tankId: number;
  speciesName: string;
  count: number;
  description?: string;
  /** When the death happened (the field name predates the time picker). */
  createdAt: string;
}

export interface WaterChange {
  id?: number;
  tankId: number;
  percentage: number;
  dateTime: string;
  comment?: string;
}

export interface AdditiveDose {
  id?: number;
  tankId: number;
  product: string;
  amount: number;
  unit: string;
  dosedAt: string;
  comment?: string;
}

export interface FilterCleaning {
  id?: number;
  tankId: number;
  cleanedAt: string;
  filterName?: string;
  comment?: string;
}

export const MEDICAL_TYPES = ['illness', 'injury', 'recovered', 'pregnant', 'birth', 'eggs', 'molt', 'other'] as const;
export type MedicalType = (typeof MEDICAL_TYPES)[number];

export interface MedicalEvent {
  id?: number;
  tankId: number;
  type: MedicalType;
  occurredAt: string;
  speciesName?: string;
  /** Illness name, what the injury was, or what "other" was. */
  condition?: string;
  /** Fish affected (illness), babies born (birth) or eggs laid (eggs). */
  count?: number;
  comment?: string;
}

/**
 * A manual change to a species' count (adding it, or editing its count), for its history.
 * Deaths and births change counts too, but those show in the history as their own entries.
 * Matched to livestock by tank + species name.
 */
export interface LivestockChange {
  id?: number;
  tankId: number;
  speciesName: string;
  changedAt: string;
  /** Missing when the species was just added. */
  fromCount?: number;
  fromIsEstimate?: boolean;
  toCount: number;
  toIsEstimate: boolean;
}
