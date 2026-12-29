import { useEffect, useState } from 'react';

import { Button } from '../ui';

const BUILD_STEPS = [
    'Found existing top products data feed',
    'Built panel based on Figma design',
    'Verified semantic token usage and rules',
    'Ran unit tests: all passed',
];

const STEP_MS = 1000;
/** Leaves time to read the last step before the story moves on. */
const PAUSE_MS = 1500;

type Props = { onBack: () => void; onBuilt: () => void };

/** Plays a scripted build, then moves on. Nothing is generated: the steps only appear in turn. */
export function BuildScreen({ onBack, onBuilt }: Props) {
    const [started, setStarted] = useState(false);
    const [stepsDone, setStepsDone] = useState(0);
    const finished = stepsDone === BUILD_STEPS.length;

    useEffect(() => {
        if (!started) return;
        const timer = finished
            ? setTimeout(onBuilt, PAUSE_MS)
            : setTimeout(() => setStepsDone(stepsDone + 1), STEP_MS);
        return () => clearTimeout(timer);
    }, [started, stepsDone, finished, onBuilt]);

    function start() {
        setStarted(true);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setStepsDone(BUILD_STEPS.length);
        }
    }

    return (
        <>
            <figure className="request">
                <figcaption>Your prompt</figcaption>
                <blockquote>
                    Add a Top Products panel to the dashboard using the already existing top product feed as the data source. <br/> <br/> [Figma File] is the source of truth, strictly follow design system rules, use cases & only use semantic tokens within the system.
                </blockquote>
            </figure>
            {/* Always present, so screen readers announce each step as it is added. */}
            <ol className="build-steps" aria-live="polite" aria-label="Build progress">
                {BUILD_STEPS.slice(0, stepsDone).map((step) => (
                    <li key={step}>{step}</li>
                ))}
            </ol>
            {started && !finished && <p className="intro-note">Working…</p>}
            <div className="intro-actions">
                <Button label="Back" onClick={onBack} />
                <Button label="Send" isPrimary isDisabled={started} onClick={start} />
            </div>
        </>
    );
}
