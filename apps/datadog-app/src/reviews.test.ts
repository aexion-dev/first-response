import { expect, test } from 'vitest';

import { summarizeReviews } from './reviews';

const review = (login: string, state: string) => ({ user: { login }, state });

test('has no decision without reviews, or with only comments', () => {
    expect(summarizeReviews([])).toBe('none');
    expect(summarizeReviews([review('ana', 'COMMENTED')])).toBe('none');
});

test('uses each person’s latest decision', () => {
    expect(
        summarizeReviews([
            review('ana', 'CHANGES_REQUESTED'),
            review('ana', 'APPROVED'),
        ]),
    ).toBe('approved');
});

test('keeps a decision after a later comment', () => {
    expect(
        summarizeReviews([
            review('ana', 'APPROVED'),
            review('ana', 'COMMENTED'),
        ]),
    ).toBe('approved');
});

test('lets one request for changes outweigh approvals', () => {
    expect(
        summarizeReviews([
            review('ana', 'CHANGES_REQUESTED'),
            review('ben', 'APPROVED'),
        ]),
    ).toBe('changes_requested');
});

test('forgets a dismissed decision', () => {
    expect(
        summarizeReviews([
            review('ana', 'APPROVED'),
            review('ana', 'DISMISSED'),
        ]),
    ).toBe('none');
});
