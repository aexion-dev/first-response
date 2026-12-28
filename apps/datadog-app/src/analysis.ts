import { findQuote, type Evidence } from './evidence';

/** Code with a plain description, for readers who may not have written it themselves. */
export type ExplainedCode = Evidence & { note: string };

export type Finding = {
    id: string;
    title: string;
    customerSees: string;
    /** What to do about it or, for an assumption, how to settle it. */
    nextStep: string;
    /** "seen" needs every quote to be in the change. Anything else is an assumption. */
    basis: 'seen' | 'assumption';
    evidence: ExplainedCode[];
};

export type Question = {
    id: string;
    prompt: string;
    options: string[];
    correctOption: number;
    /** The code the answer relies on. It is not shown, only checked. */
    basedOn: Evidence;
    explanation: string;
};

export type Analysis = {
    pullRequest: number;
    /** The commit this was written for. */
    commit: string;
    summary: string;
    findings: Finding[];
    questions: Question[];
};

/** The chosen option for each question ID. */
export type Answers = Record<string, number>;

type Files = Parameters<typeof findQuote>[1];

export type FindingBasis = Finding['basis'] | 'unsupported';

/** Lets a finding claim it was seen in the code only when all of its quotes really are. */
export function checkBasis(finding: Finding, files: Files): FindingBasis {
    const found =
        finding.evidence.length > 0 &&
        finding.evidence.every((item) => findQuote(item, files) !== null);
    return found ? finding.basis : 'unsupported';
}

/** A question is only fair while the code its answer relies on is still in the change. */
export function usableQuestions(questions: Question[], files: Files): Question[] {
    return questions.filter(({ basedOn }) => findQuote(basedOn, files) !== null);
}

export function isComplete(questions: Question[], answers: Answers): boolean {
    return questions.every(({ id }) => answers[id] !== undefined);
}

export function isCorrect(question: Question, answers: Answers): boolean {
    return answers[question.id] === question.correctOption;
}
