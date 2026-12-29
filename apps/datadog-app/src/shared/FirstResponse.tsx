import './shared.css';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Button, Text } from '#ui';

import type { Answers } from './analysis';
import { AppName } from './AppName';
import { INCIDENTS } from './incidents';
import { Loader } from './Loader';
import { Ownership } from './Ownership';
import { PracticeIncident } from './PracticeIncident';
import { ReleaseOverview } from './ReleaseOverview';
import { sampleAnalysis } from './sampleAnalysis';
import { Scenarios } from './Scenarios';
import { StepList } from './StepList';
import type { StepId } from './steps';
import type { CatalogEntry, ReleaseOverview as Release } from './types';

type Props = {
    loadRelease: () => Promise<Release>;
    loadOwnership: () => Promise<CatalogEntry[]>;
    /** Leads on from the last scenario. Leave it out where the steps are the end. */
    onFinish?: (answers: Answers) => void;
    /** An extra screen beside the steps. Leave it out where there are no errors to search. */
    errorSearch?: { isOpen: boolean; onToggle: () => void; content: ReactNode };
};

/** The four steps. Each app that shows them brings its own data and its own "#ui" components. */
export function FirstResponse({ loadRelease, loadOwnership, onFinish, errorSearch }: Props) {
    const [step, setStep] = useState<StepId>('release');
    // Progress lives here so it survives moving between steps. Nothing is saved, so a refresh
    // starts over.
    const [finished, setFinished] = useState<StepId[]>([]);
    const [answers, setAnswers] = useState<Answers>({});
    const [incident, setIncident] = useState(0);
    const [checked, setChecked] = useState<string[]>([]);

    const content = useRef<HTMLDivElement>(null);
    const view = errorSearch?.isOpen ? 'errors' : step === 'incident' ? `incident-${incident}` : step;
    const shown = useRef(view);
    useEffect(() => {
        if (shown.current === view) return;
        shown.current = view;
        window.scrollTo(0, 0);
        content.current?.focus({ preventScroll: true });
    }, [view]);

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
        <>
            <header className="app-header">
                <AppName as="h1" />
                {errorSearch && (
                    <Button
                        label={errorSearch.isOpen ? 'Back to steps' : 'Captured errors'}
                        onClick={errorSearch.onToggle}
                    />
                )}
            </header>
            {!errorSearch?.isOpen && (
                <StepList
                    current={step}
                    finished={finished}
                    onSelect={setStep}
                />
            )}
            <div ref={content} tabIndex={-1} className="focus-target">
                {errorSearch?.isOpen ? (
                    errorSearch.content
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
                        onFinish={onFinish && (() => onFinish(answers))}
                    />
                ) : step === 'ownership' ? (
                    <Loader
                        key="ownership"
                        name="the owners"
                        load={loadOwnership}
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
                        load={loadRelease}
                        problem="GitHub or the Datadog connection didn’t respond as expected."
                    >
                        {renderStep}
                    </Loader>
                )}
            </div>
        </>
    );
}
