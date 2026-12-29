import { isLocked, STEPS, type StepId } from './steps';

type Props = {
    current: StepId;
    finished: StepId[];
    onSelect: (step: StepId) => void;
};

type Status = 'done' | 'current' | 'todo';

const STATUS_TEXT: Record<Status, string> = {
    done: 'done',
    current: 'in progress',
    todo: 'not done',
};

/** Shows progress and lets people go back. Steps open one at a time. */
export function StepList({ current, finished, onSelect }: Props) {
    const position = STEPS.findIndex(({ id }) => id === current);

    return (
        <nav aria-label="Progress" className="step-nav">
            <ol className="steps">
                {STEPS.map(({ id, label }, index) => {
                    const status = finished.includes(id) ? 'done' : id === current ? 'current' : 'todo';
                    const locked = isLocked(id, finished);
                    return (
                        <li key={id}>
                            <button
                                type="button"
                                className={`step step-${status}`}
                                disabled={locked}
                                aria-current={id === current ? 'step' : undefined}
                                onClick={() => onSelect(id)}
                            >
                                <StepIcon status={status} />
                                <span className="step-label">
                                    {index + 1}. {label}
                                </span>
                                <span className="visually-hidden">
                                    {' '}
                                    ({locked ? 'locked' : STATUS_TEXT[status]})
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
            {/* Phones have no room for the labels, so only the current one is shown. */}
            <p className="step-short" aria-hidden="true">
                Step {position + 1} of {STEPS.length}: <strong>{STEPS[position].label}</strong>
            </p>
        </nav>
    );
}

/** A check when done, half filled when in progress, and a dashed ring when not done. */
function StepIcon({ status }: { status: Status }) {
    return (
        <svg className="step-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle
                cx="8"
                cy="8"
                r="7"
                strokeDasharray={status === 'done' ? undefined : '2.4 2'}
            />
            {status === 'done' && <path d="M4.8 8.2 7 10.4l4.2-4.6" />}
            {status === 'current' && <path className="step-half" d="M8 1a7 7 0 0 0 0 14z" />}
        </svg>
    );
}
