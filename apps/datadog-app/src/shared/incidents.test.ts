import { expect, test } from 'vitest';

import { isErrorId } from '../errorId';
import { INCIDENTS } from './incidents';
import { sampleAnalysis } from './sampleAnalysis';

test('every question has a correct option, an explanation and its own ID', () => {
    const questions = INCIDENTS.flatMap((incident) => incident.questions);
    for (const { options, correctOption, explanation } of questions) {
        expect(options[correctOption]).toBeDefined();
        expect(explanation).not.toBe('');
    }
    expect(new Set(questions.map(({ id }) => id)).size).toBe(questions.length);
});

test('every incident tests a scenario people have read', () => {
    const shown = sampleAnalysis.findings.filter(({ basis }) => basis === 'seen');
    for (const { scenario } of INCIDENTS) {
        expect(shown.map(({ id }) => id)).toContain(scenario);
    }
});

test('the right answers are not always in the same place', () => {
    for (const { questions } of INCIDENTS) {
        expect(new Set(questions.map((q) => q.correctOption)).size).toBe(questions.length);
    }
});

test('every incident can be found in Captured errors, and any message quotes that error', () => {
    for (const { errorId, message } of INCIDENTS) {
        expect(isErrorId(errorId)).toBe(true);
        if (message) expect(message.paragraphs('').join()).toContain(errorId);
    }
});
