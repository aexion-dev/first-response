export const STEPS = [
    { id: 'release', label: 'Your change' },
    { id: 'code', label: 'What could go wrong' },
    { id: 'ownership', label: 'Who owns what' },
    { id: 'incident', label: 'Practice an incident' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];

/** Steps open in order: every earlier step has to be finished first. */
export function isLocked(step: StepId, finished: StepId[]): boolean {
    const earlier = STEPS.slice(0, STEPS.findIndex(({ id }) => id === step));
    return !earlier.every(({ id }) => finished.includes(id));
}
