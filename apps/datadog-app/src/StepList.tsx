import { STEPS, type StepId } from './steps';

type Props = {
    current: StepId;
    done: Record<StepId, boolean>;
    onSelect: (step: StepId) => void;
};

/** Shows progress and lets people jump to any step. Nothing is locked. */
export function StepList({ current, done, onSelect }: Props) {
    const position = STEPS.findIndex(({ id }) => id === current);

    return (
        <nav aria-label="Steps" className="step-nav">
            <p className="step-short">
                Step {position + 1} of {STEPS.length}: <strong>{STEPS[position].label}</strong>
            </p>
            <ol className="steps">
                {STEPS.map(({ id, label }, index) => (
                    <li key={id}>
                        <button
                            type="button"
                            className={done[id] ? 'step step-done' : 'step'}
                            aria-current={id === current ? 'step' : undefined}
                            onClick={() => onSelect(id)}
                        >
                            <span className="step-mark" aria-hidden="true">
                                {done[id] ? '✓' : index + 1}
                            </span>
                            {label}
                            <span className="visually-hidden">
                                {done[id] ? ' (done)' : ' (not done)'}
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
        </nav>
    );
}
