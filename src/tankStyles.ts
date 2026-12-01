import type { WaterType } from './types';

export const WATER_TYPE_BADGE: Record<WaterType, string> = {
  Fresh: 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200',
  Brackish: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-200',
  Salt: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
};
