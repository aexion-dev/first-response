import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { StatusPill } from '@datadog/druids/pills/StatusPill';
import { Text } from '@datadog/druids/typography/Text';
import { useRef, useState } from 'react';

import { checkBasis, usableQuestions, type Answers, type Finding } from './analysis';
import { CodeQuote } from './CodeQuote';
import { KnowledgeCheck } from './KnowledgeCheck';
import type { ReleaseOverview } from './pullRequest.backend';
import { sampleAnalysis } from './sampleAnalysis';

const BASIS = {
    seen: { label: 'Seen in the code', level: 'default' },
    assumption: { label: 'Assumption', level: 'default' },
    unsupported: { label: 'Code not found', level: 'danger' },
} as const;

type Props = {
    release: ReleaseOverview;
    answers: Answers;
    onAnswersChange: (answers: Answers) => void;
};

export function CodeUnderstanding({ release, answers, onAnswersChange }: Props) {
    const [checking, setChecking] = useState(Object.keys(answers).length > 0);
    const top = useRef<HTMLDivElement>(null);

    function show(check: boolean) {
        setChecking(check);
        top.current?.focus(); // Also scrolls back to the top.
    }

    if (sampleAnalysis.pullRequest !== release.number) {
        return (
            <Text as="p">There is no sample analysis for pull request #{release.number}.</Text>
        );
    }

    const questions = usableQuestions(sampleAnalysis.questions, release.files);
    // Assumptions stay in the analysis but are hidden for now.
    const scenarios = sampleAnalysis.findings.filter(({ basis }) => basis === 'seen');
    const outdated = !release.headCommit.startsWith(sampleAnalysis.commit);

    return (
        <article aria-labelledby="code-title">
            <div ref={top} tabIndex={-1} className="focus-target">
                <MessageBox level="warning" marginBottom="lg">
                    <strong>Sample analysis.</strong> Prepared in advance for pull request #{release.number}. No AI ran to
                    produce this page. The quoted lines are checked against the pull request
                    each time it loads.
                    {outdated &&
                        ' The pull request has changed since this was written, so parts may be out of date.'}
                </MessageBox>
                <Text as="h2" id="code-title" size="xl" weight="bold" marginBottom="md">
                    {checking
                        ? 'Knowledge check'
                        : 'What could go wrong with this change'}
                </Text>
            </div>

            {checking ? (
                <KnowledgeCheck
                    questions={questions}
                    answers={answers}
                    onAnswersChange={onAnswersChange}
                    onLeave={() => show(false)}
                />
            ) : (
                <>
                    <Text as="p" className="prose">
                        {sampleAnalysis.summary}
                    </Text>
                    <section className="release-section" aria-labelledby="findings-title">
                        <Text as="h3" id="findings-title" weight="bold" size="lg">
                            Scenarios
                        </Text>
                        {scenarios.map((finding) => (
                            <FindingCard
                                key={finding.id}
                                finding={finding}
                                release={release}
                            />
                        ))}
                    </section>
                    <section className="release-section" aria-labelledby="check-title">
                        <Text as="h3" id="check-title" weight="bold" size="lg">
                            Check your understanding
                        </Text>
                        {questions.length > 0 ? (
                            <>
                                <Text as="p" className="prose" marginBottom="md">
                                    {questions.length} questions about what happens when this
                                    change fails, and what you would do. The scenarios
                                    are hidden while you answer.
                                </Text>
                                <Button
                                    label="Start knowledge check"
                                    isPrimary
                                    onClick={() => show(true)}
                                />
                            </>
                        ) : (
                            <Text as="p">
                                The code behind these questions has changed, so the check
                                is unavailable.
                            </Text>
                        )}
                    </section>
                </>
            )}
        </article>
    );
}

function FindingCard({ finding, release }: { finding: Finding; release: ReleaseOverview }) {
    const basis = BASIS[checkBasis(finding, release.files)];

    return (
        <section
            className={finding.basis === 'assumption' ? 'finding assumption' : 'finding'}
            aria-labelledby={`finding-${finding.id}`}
        >
            <div className="finding-title">
                <Text as="h4" id={`finding-${finding.id}`} weight="bold" size="md">
                    {finding.title}
                </Text>
                <StatusPill level={basis.level} isSoft>
                    {basis.label}
                </StatusPill>
            </div>
            <p className="prose">
                <strong>What customers see:</strong> {finding.customerSees}
            </p>
            <p className="prose">
                <strong>
                    {finding.basis === 'assumption' ? 'How to find out:' : 'What to do:'}
                </strong>{' '}
                {finding.nextStep}
            </p>
            {/* Closed at first: the code is proof for those who want it, not required reading. */}
            <details className="finding-code">
                <summary>Show the code behind this</summary>
                {finding.evidence.map((item) => (
                    <CodeQuote
                        key={item.path + item.quote}
                        evidence={item}
                        release={release}
                    />
                ))}
            </details>
        </section>
    );
}
