import './App.css';

import { Button } from '@datadog/druids/form/Button';
import { Spacing } from '@datadog/druids/layout/Spacing';
import { Text } from '@datadog/druids/typography/Text';
import { useEffect, useRef, useState } from 'react';

import type { Answers } from './analysis';
import { ErrorSearch } from './ErrorSearch';
import { INCIDENTS } from './incidents';
import { Loader } from './Loader';
import { Ownership } from './Ownership';
import { getOwnership } from './ownership.backend';
import { PracticeIncident } from './PracticeIncident';
import { getReleaseOverview, type ReleaseOverview as Release } from './pullRequest.backend';
import { ReleaseOverview } from './ReleaseOverview';
import { sampleAnalysis } from './sampleAnalysis';
import { Scenarios } from './Scenarios';
import { StepList } from './StepList';
import type { StepId } from './steps';

/** Links to a single error open the error search. */
function linksToErrors(): boolean {
    const params = new URLSearchParams(window.location.search);
    return params.has('errorId') || params.get('view') === 'errors';
}

function App() {
    const [step, setStep] = useState<StepId>('release');
    const [showErrors, setShowErrors] = useState(linksToErrors);
    // Progress lives here so it survives moving between steps. Nothing is saved, so a refresh
    // starts over.
    const [finished, setFinished] = useState<StepId[]>([]);
    const [answers, setAnswers] = useState<Answers>({});
    const [incident, setIncident] = useState(0);
    const [checked, setChecked] = useState<string[]>([]);

    const content = useRef<HTMLDivElement>(null);
    const view = showErrors ? 'errors' : step === 'incident' ? `incident-${incident}` : step;
    const shown = useRef(view);
    useEffect(() => {
        if (shown.current === view) return;
        shown.current = view;
        window.scrollTo(0, 0);
        content.current?.focus({ preventScroll: true });
    }, [view]);

    function toggleErrors(show: boolean) {
        const url = new URL(window.location.href);
        url.searchParams.delete('errorId');
        if (show) url.searchParams.set('view', 'errors');
        else url.searchParams.delete('view');
        window.history.replaceState(null, '', url);
        setShowErrors(show);
    }

    function finish(id: StepId) {
        setFinished((ids) => (ids.includes(id) ? ids : [...ids, id]));
    }

    function goOn(next: StepId) {
        finish(step);
        setStep(next);
    }

    function checkIncident() {
        const all = [...checked, INCIDENTS[incident].id];
        setChecked(all);
        if (INCIDENTS.every(({ id }) => all.includes(id))) finish('incident');
    }

    function renderStep(release: Release) {
        if (step === 'release') {
            return (
                <>
                    <ReleaseOverview release={release} />
                    <div className="step-actions">
                        <Button label="Continue" isPrimary onClick={() => goOn('code')} />
                    </div>
                </>
            );
        }
        return (
            <>
                {sampleAnalysis.pullRequest === release.number ? (
                    <Scenarios release={release} />
                ) : (
                    <Text as="p">
                        There is no sample analysis for pull request #{release.number}.
                    </Text>
                )}
                <div className="step-actions">
                    <Button label="Back" onClick={() => setStep('release')} />
                    <Button label="Continue" isPrimary onClick={() => goOn('ownership')} />
                </div>
            </>
        );
    }

    return (
        <Spacing as="main" padding="lg">
            <header className="app-header">
                <Text as="h1" size="xl" weight="bold">
                    First Response
                </Text>
                {showErrors ? (
                    <Button label="Back to steps" onClick={() => toggleErrors(false)} />
                ) : (
                    <Button label="Captured errors" onClick={() => toggleErrors(true)} />
                )}
            </header>
            {!showErrors && (
                <StepList
                    current={step}
                    finished={finished}
                    onSelect={setStep}
                />
            )}
            <div ref={content} tabIndex={-1} className="focus-target">
                {showErrors ? (
                    <ErrorSearch />
                ) : step === 'incident' ? (
                    <PracticeIncident
                        key={incident}
                        index={incident}
                        answers={answers}
                        submitted={checked.includes(INCIDENTS[incident].id)}
                        onAnswersChange={setAnswers}
                        onSubmit={checkIncident}
                        onBack={() =>
                            incident > 0 ? setIncident(incident - 1) : setStep('ownership')
                        }
                        onNext={() => setIncident(incident + 1)}
                    />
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
                                onBack={() => setStep('code')}
                                onNext={() => goOn('incident')}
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
