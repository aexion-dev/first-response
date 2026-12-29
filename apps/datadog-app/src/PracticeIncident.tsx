import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { Text } from '@datadog/druids/typography/Text';
import type { FormEvent } from 'react';

import { isComplete, type Answers } from './analysis';
import { INCIDENTS } from './incidents';
import { QuestionList, Score } from './QuestionList';

const time = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

type Props = {
    /** Position in the list of incidents. */
    index: number;
    answers: Answers;
    submitted: boolean;
    onAnswersChange: (answers: Answers) => void;
    onSubmit: () => void;
    onBack: () => void;
    onNext: () => void;
};

export function PracticeIncident({
    index,
    answers,
    submitted,
    onAnswersChange,
    onSubmit,
    onBack,
    onNext,
}: Props) {
    const incident = INCIDENTS[index];
    const { questions, screenshot, message } = incident;
    const complete = isComplete(questions, answers);
    const isLast = index === INCIDENTS.length - 1;
    const startedAt = time.format(new Date(incident.timestamp));

    function submit(event: FormEvent) {
        event.preventDefault();
        if (complete) onSubmit();
    }

    return (
        <form onSubmit={submit} aria-labelledby="incident-title">
            <MessageBox level="warning" marginBottom="lg">
                <strong>Simulated incident.</strong> We caused this failure on purpose in a copy of the
                sample app. The screenshot and the error are real recordings of it. The customer
                reports and the releases are made up.
            </MessageBox>
            <Text as="h2" id="incident-title" size="xl" weight="bold" marginBottom="md">
                Scenario {index + 1} of {INCIDENTS.length}
            </Text>
            <p className="prose">
                <strong>The alert:</strong> {incident.alert}
            </p>

            <section className="release-section" aria-labelledby="investigate-title">
                <Text as="h3" id="investigate-title" weight="bold" size="lg">
                    Investigate
                </Text>
                <section className="finding" aria-labelledby="customers-title">
                    <Text as="h4" id="customers-title" weight="bold" size="md">
                        What customers see
                    </Text>
                    <img className="screenshot" {...screenshot} />
                </section>
                <section className="finding" aria-labelledby="recorded-title">
                    <Text as="h4" id="recorded-title" weight="bold" size="md">
                        What Datadog recorded
                    </Text>
                    <dl className="recorded">
                        {incident.recorded.map(({ label, value }) => (
                            <Recorded key={label} label={label}>
                                {value}
                            </Recorded>
                        ))}
                        <Recorded label="Time">{startedAt}</Recorded>
                        <Recorded label="Error ID">
                            <code>{incident.errorId}</code>
                        </Recorded>
                    </dl>
                </section>
            </section>

            <section className="release-section" aria-labelledby="decide-title">
                <Text as="h3" id="decide-title" weight="bold" size="lg">
                    Decide
                </Text>
                {submitted && <Score questions={questions} answers={answers} />}
                <QuestionList
                    questions={questions}
                    answers={answers}
                    submitted={submitted}
                    onAnswersChange={onAnswersChange}
                />
            </section>

            {submitted && (
                <section className="release-section" aria-labelledby="review-title">
                    <Text as="h3" id="review-title" weight="bold" size="lg">
                        {message.title}
                    </Text>
                    <blockquote className="message">
                        {message.paragraphs(startedAt).map((text) => (
                            <p key={text}>{text}</p>
                        ))}
                    </blockquote>
                </section>
            )}

            <div className="step-actions">
                <Button label="Back" onClick={onBack} />
                {!submitted && (
                    <>
                        <Button
                            label="Check answers"
                            type="submit"
                            isPrimary
                            isDisabled={!complete}
                        />
                        {!complete && (
                            <Text variant="secondary">Answer all questions to continue.</Text>
                        )}
                    </>
                )}
                {submitted && !isLast && (
                    <Button label="Next scenario" isPrimary onClick={onNext} />
                )}
                {submitted && isLast && <Text>You’ve finished every step.</Text>}
            </div>
        </form>
    );
}

function Recorded({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <>
            <dt>{label}</dt>
            <dd>{children}</dd>
        </>
    );
}
