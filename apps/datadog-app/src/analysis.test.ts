import { expect, test } from 'vitest';

import {
    checkBasis,
    isComplete,
    isCorrect,
    type Finding,
    type Question,
} from './analysis';
import { sampleAnalysis } from './sampleAnalysis';

const files = [{ path: 'a.ts', patch: '@@ -0,0 +1 @@\n+real();' }];
const real = { note: '', path: 'a.ts', quote: 'real();' };
const invented = { note: '', path: 'a.ts', quote: 'invented();' };

const finding = (basis: Finding['basis'], evidence: Finding['evidence']): Finding => ({
    id: 'f',
    title: '',
    customerSees: '',
    nextStep: '',
    basis,
    evidence,
});
const question: Question = {
    id: 'q',
    prompt: '',
    options: ['a', 'b'],
    correctOption: 1,
    explanation: '',
};

test('a finding needs every quote to be real', () => {
    expect(checkBasis(finding('seen', [real]), files)).toBe('seen');
    expect(checkBasis(finding('assumption', [real]), files)).toBe('assumption');
    expect(checkBasis(finding('seen', [real, invented]), files)).toBe('unsupported');
    expect(checkBasis(finding('seen', []), files)).toBe('unsupported');
});

test('only the correct option is right', () => {
    expect(isCorrect(question, { q: 1 })).toBe(true);
    expect(isCorrect(question, { q: 0 })).toBe(false);
    expect(isCorrect(question, {})).toBe(false);
});

test('the check is complete only when every question is answered', () => {
    expect(isComplete([question], {})).toBe(false);
    expect(isComplete([question], { q: 0 })).toBe(true);
});

test('every scenario has its own ID', () => {
    const ids = sampleAnalysis.findings.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
});
