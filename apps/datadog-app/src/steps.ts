export const STEPS = [
    { id: 'release', label: 'Your change' },
    { id: 'code', label: 'What could go wrong' },
    { id: 'check', label: 'Check your understanding' },
    { id: 'ownership', label: 'Who owns what' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];
