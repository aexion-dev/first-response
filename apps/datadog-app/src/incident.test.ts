import { expect, test } from 'vitest';

import { isErrorId } from './errorId';
import { INCIDENT_QUESTIONS, RECORDED_ERROR } from './incident';

test('every incident question has a correct option and an explanation', () => {
    for (const { options, correctOption, explanation } of INCIDENT_QUESTIONS) {
        expect(options[correctOption]).toBeDefined();
        expect(explanation).not.toBe('');
    }
});

test('the recorded error can be found in Captured errors', () => {
    expect(isErrorId(RECORDED_ERROR.errorId)).toBe(true);
    expect(RECORDED_ERROR.message).toContain(String(RECORDED_ERROR.status));
});
