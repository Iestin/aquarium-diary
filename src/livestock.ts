import type { Livestock } from './types';

/** Species names are matched ignoring case and surrounding spaces ("neon tetra " = "Neon tetra"). */
export function sameSpecies(a: string | undefined, b: string | undefined): boolean {
  return a !== undefined && b !== undefined && a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** "20", or "~20" for an estimated count. */
export function formatLivestockCount({ count, countIsEstimate }: Pick<Livestock, 'count' | 'countIsEstimate'>): string {
  return countIsEstimate ? `~${count}` : String(count);
}
