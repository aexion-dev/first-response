import { expect, test } from 'vitest';

import { responsibility, sortForTeam, teamName } from './owners';

const entry = (name: string, owner: string | null) => ({
    name,
    title: name,
    description: '',
    owner,
    dependsOn: [],
});
const mine = entry('screens', 'us');
const theirs = entry('service', 'them');
const nobodys = entry('new', null);

test('says who should act when a part breaks', () => {
    expect(responsibility(mine, 'us')).toBe('yours');
    expect(responsibility(theirs, 'us')).toBe('other');
});

test('a part without an owner is never given to anyone', () => {
    expect(responsibility(nobodys, 'us')).toBe('unowned');
    expect(responsibility(nobodys, '')).toBe('unowned');
});

test('lists your parts first and unowned parts last', () => {
    expect(sortForTeam([nobodys, theirs, mine], 'us')).toEqual([mine, theirs, nobodys]);
});

test('makes team handles readable', () => {
    expect(teamName('backend-team')).toBe('Back-end Team');
    expect(teamName('experience-engineering')).toBe('Experience Engineering');
});
