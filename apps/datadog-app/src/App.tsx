import './App.css';

import { Button } from '@datadog/druids/form/Button';
import { Spacing } from '@datadog/druids/layout/Spacing';
import { Text } from '@datadog/druids/typography/Text';
import { useEffect, useRef, useState } from 'react';

import type { Answers } from './analysis';
import { ErrorSearch } from './ErrorSearch';
import { KnowledgeCheck } from './KnowledgeCheck';
import { Loader } from './Loader';
import { Ownership } from './Ownership';
import { getOwnership } from './ownership.backend';
import { getReleaseOverview, type ReleaseOverview as Release } from './pullRequest.backend';
import { ReleaseOverview } from './ReleaseOverview';
import { sampleAnalysis } from './sampleAnalysis';
import { Scenarios } from './Scenarios';
import { StepList } from './StepList';
import { STEPS, type StepId } from './steps';

function readLocation(): { step: StepId; showErrors: boolean } {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    return {
        step: STEPS.find(({ id }) => id === view)?.id ?? 'release',
        // Links to a single error open the error search.
        showErrors: params.has('errorId') || view === 'errors',
    };
}

function App() {
    const [{ step, showErrors }, setLocation] = useState(readLocation);
    // Progress lives here so it survives moving between steps. Nothing is saved.
    const [read, setRead] = useState<StepId[]>([]);
    const [answers, setAnswers] = useState<Answers>({});
    const [submitted, setSubmitted] = useState(false);
    const [finished, setFinished] = useState(false);

    const content = useRef<HTMLDivElement>(null);
    const view = showErrors ? 'errors' : step;
    const shown = useRef(view);
    useEffect(() => {
        if (shown.current === view) return;
        shown.current = view;
        window.scrollTo(0, 0);
        content.current?.focus({ preventScroll: true });
    }, [view]);

    function open(next: StepId | 'errors') {
        const url = new URL(window.location.href);
        url.searchParams.delete('errorId');
        url.searchParams.set('view', next);
        window.history.replaceState(null, '', url);
        setLocation(
            next === 'errors' ? { step, showErrors: true } : { step: next, showErrors: false },
        );
    }

    function finishReading(next: StepId) {
        setRead((steps) => [...steps, step]);
        open(next);
    }

    function renderStep(release: Release) {
        if (step === 'release') {
            return (
                <>
                    <ReleaseOverview release={release} />
                    <div className="step-actions">
                        <Button label="Continue" isPrimary onClick={() => finishReading('code')} />
                    </div>
                </>
            );
        }
        if (sampleAnalysis.pullRequest !== release.number) {
            return (
                <Text as="p">
                    There is no sample analysis for pull request #{release.number}.
                </Text>
            );
        }
        if (step === 'code') {
            return (
                <>
                    <Scenarios release={release} />
                    <div className="step-actions">
                        <Button label="Back" onClick={() => open('release')} />
                        <Button label="Continue" isPrimary onClick={() => finishReading('check')} />
                    </div>
                </>
            );
        }
        return (
            <KnowledgeCheck
                release={release}
                answers={answers}
                submitted={submitted}
                onAnswersChange={setAnswers}
                onSubmit={() => setSubmitted(true)}
                onBack={() => open('code')}
                onNext={() => open('ownership')}
            />
        );
    }

    return (
        <Spacing as="main" padding="lg">
            <header className="app-header">
                <Text as="h1" size="xl" weight="bold">
                    First Response
                </Text>
                {showErrors ? (
                    <Button label="Back to steps" onClick={() => open(step)} />
                ) : (
                    <Button label="Captured errors" onClick={() => open('errors')} />
                )}
            </header>
            {!showErrors && (
                <StepList
                    current={step}
                    done={{
                        release: read.includes('release'),
                        code: read.includes('code'),
                        check: submitted,
                        ownership: finished,
                    }}
                    onSelect={open}
                />
            )}
            <div ref={content} tabIndex={-1} className="focus-target">
                {showErrors ? (
                    <ErrorSearch />
                ) : step === 'ownership' ? (
                    <Loader
                        key="ownership"
                        name="the owners"
                        load={getOwnership}
                        problem="Datadog’s Software Catalog didn’t respond as expected."
                    >
                        {(entries) => (
                            <Ownership
                                entries={entries}
                                finished={finished}
                                onFinish={() => setFinished(true)}
                                onBack={() => open('check')}
                            />
                        )}
                    </Loader>
                ) : (
                    <Loader
                        key="release"
                        name="the pull request"
                        load={getReleaseOverview}
                        problem="GitHub or the Datadog connection didn’t respond as expected."
                    >
                        {renderStep}
                    </Loader>
                )}
            </div>
        </Spacing>
    );
}

export default App;
