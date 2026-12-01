import { describe, expect, it } from 'vitest';
import { localInputToIso, toLocalInputValue } from './dates';
import { formatLivestockCount, sameSpecies } from './livestock';
import { medicalTitle } from './timeline';
import { formatParameterShort, parseWaterParameterFields } from './waterParameters';

describe('dates', () => {
  it('round-trips a datetime-local value through ISO', () => {
    expect(toLocalInputValue(localInputToIso('2026-12-01T09:30'))).toBe('2026-12-01T09:30');
  });
});

describe('livestock helpers', () => {
  it('compares species names ignoring case and spaces', () => {
    expect(sameSpecies(' Neon Tetra', 'neon tetra ')).toBe(true);
    expect(sameSpecies('Neon tetra', 'Cardinal tetra')).toBe(false);
    expect(sameSpecies(undefined, undefined)).toBe(false);
  });

  it('marks estimated counts with a tilde', () => {
    expect(formatLivestockCount({ count: 30, countIsEstimate: true })).toBe('~30');
    expect(formatLivestockCount({ count: 30 })).toBe('30');
  });
});

describe('water parameters', () => {
  it('parses filled-in fields and drops blank ones', () => {
    expect(parseWaterParameterFields({ ph: '7.2', nitrate: ' 10 ', ammonia: '', comment: 'ignored' })).toEqual({ ph: 7.2, nitrate: 10 });
  });

  it('keeps a zero reading', () => {
    expect(parseWaterParameterFields({ ammonia: '0' })).toEqual({ ammonia: 0 });
  });

  it('formats short labels with units', () => {
    expect(formatParameterShort('nitrate', 18)).toBe('NO₃ 18 ppm');
    expect(formatParameterShort('ph', 7)).toBe('pH 7');
    expect(formatParameterShort('temperature', 25.5)).toBe('Temp 25.5°C');
  });
});

describe('medical titles', () => {
  const base = { tankId: 1, occurredAt: '2026-12-01T10:00:00.000Z' };

  it.each([
    [{ type: 'illness', speciesName: 'Neon tetra', condition: 'Ich', count: 2 }, 'Ich · Neon tetra (2)'],
    [{ type: 'illness', condition: 'Ich' }, 'Ich'],
    [{ type: 'injury', speciesName: 'Betta', condition: 'torn fin' }, 'Injury: torn fin · Betta'],
    [{ type: 'recovered', speciesName: 'Betta', condition: 'Ich' }, 'Recovered from Ich · Betta'],
    [{ type: 'pregnant', speciesName: 'Guppy' }, 'Guppy is pregnant'],
    [{ type: 'birth', speciesName: 'Guppy', count: 12 }, 'Guppy gave birth (12)'],
    [{ type: 'eggs' }, 'Eggs laid'],
    [{ type: 'molt', speciesName: 'Amano shrimp' }, 'Amano shrimp molted'],
    [{ type: 'other', condition: 'Not eating', speciesName: 'Betta' }, 'Not eating · Betta'],
  ] as const)('%o → %s', (event, title) => {
    expect(medicalTitle({ ...base, ...event })).toBe(title);
  });
});
