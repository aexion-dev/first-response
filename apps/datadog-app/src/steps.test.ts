import { expect, test } from 'vitest';

import { isLocked } from './steps';

test('only the first step is open at the start', () => {
    expect(isLocked('release', [])).toBe(false);
    expect(isLocked('code', [])).toBe(true);
    expect(isLocked('incident', [])).toBe(true);
});

test('finishing a step opens the next one only, and earlier steps stay open', () => {
    expect(isLocked('ownership', ['release', 'code'])).toBe(false);
    expect(isLocked('incident', ['release', 'code'])).toBe(true);
    expect(isLocked('release', ['release', 'code'])).toBe(false);
});

test('a later finished step does not make up for a skipped one', () => {
    expect(isLocked('incident', ['release', 'ownership'])).toBe(true);
});
