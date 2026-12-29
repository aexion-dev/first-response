import { useEffect, useRef, useState } from 'react';

import type { Answers } from '@shared/analysis';
import { FirstResponse } from '@shared/FirstResponse';
import type { CatalogEntry, ReleaseOverview } from '@shared/types';

import { Completed } from './completed/Completed';
import owners from './data/owners.json';
import savedPullRequest from './data/pullRequest.json';
import { Introduction } from './intro/Introduction';

// Saved from the Datadog app, in the same shape its backend functions return.
const pullRequest = savedPullRequest as ReleaseOverview;
const loadRelease = () => Promise.resolve(pullRequest);
const loadOwnership = () => Promise.resolve<CatalogEntry[]>(owners);

export function App() {
    const [run, setRun] = useState(0);
    // A new key clears the introduction, steps and answers.
    return <Demo key={run} isRestart={run > 0} onStartOver={() => setRun(run + 1)} />;
}

type Props = { isRestart: boolean; onStartOver: () => void };

function Demo({ isRestart, onStartOver }: Props) {
    const [screen, setScreen] = useState<'introduction' | 'steps' | 'completed'>('introduction');
    const [answers, setAnswers] = useState<Answers>({});
    const main = useRef<HTMLElement>(null);

    // Moves readers to each new screen, but leaves the first page load alone.
    const shown = useRef(isRestart ? null : screen);
    useEffect(() => {
        if (shown.current === screen) return;
        shown.current = screen;
        window.scrollTo(0, 0);
        main.current?.focus({ preventScroll: true });
    }, [screen]);

    return (
        <main ref={main} tabIndex={-1} className="focus-target">
            {screen === 'introduction' && (
                <Introduction pullRequest={pullRequest} onFinish={() => setScreen('steps')} />
            )}
            {/* Stays on the page once open, so Back returns to the last scenario. */}
            <div hidden={screen !== 'steps'} className="steps-page">
                <FirstResponse
                    loadRelease={loadRelease}
                    loadOwnership={loadOwnership}
                    onFinish={(finalAnswers) => {
                        setAnswers(finalAnswers);
                        setScreen('completed');
                    }}
                />
            </div>
            {screen === 'completed' && (
                <Completed
                    answers={answers}
                    onBack={() => setScreen('steps')}
                    onStartOver={onStartOver}
                />
            )}
        </main>
    );
}
