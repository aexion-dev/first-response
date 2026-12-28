import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { Text } from '@datadog/druids/typography/Text';
import type { FormEvent } from 'react';

import { isComplete, type Answers } from './analysis';
import screenshot from './assets/analytics-outage.png';
import { INCIDENT_QUESTIONS, RECORDED_ERROR } from './incident';
import { QuestionList, Score } from './QuestionList';

const time = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

type Props = {
    answers: Answers;
    submitted: boolean;
    onAnswersChange: (answers: Answers) => void;
    onSubmit: () => void;
    onBack: () => void;
};

export function PracticeIncident({
    answers,
    submitted,
    onAnswersChange,
    onSubmit,
    onBack,
}: Props) {
    const complete = isComplete(INCIDENT_QUESTIONS, answers);
    const startedAt = time.format(new Date(RECORDED_ERROR.timestamp));

    function submit(event: FormEvent) {
        event.preventDefault();
        if (complete) onSubmit();
    }

    return (
        <form onSubmit={submit} aria-labelledby="incident-title">
            <MessageBox level="warning" marginBottom="lg">
                <strong>Simulated incident.</strong> The screenshot and the error were recorded
                from a real run of the sample app. The customer reports and the release history
                are made up.
            </MessageBox>
            <Text as="h2" id="incident-title" size="xl" weight="bold" marginBottom="md">
                Practice an incident
            </Text>
            <p className="prose">
                <strong>The alert:</strong> Several customers say the dashboard shows an error
                instead of their figures.
            </p>

            <section className="release-section" aria-labelledby="investigate-title">
                <Text as="h3" id="investigate-title" weight="bold" size="lg">
                    Investigate
                </Text>
                <section className="finding" aria-labelledby="customers-title">
                    <Text as="h4" id="customers-title" weight="bold" size="md">
                        What customers see
                    </Text>
                    <img
                        className="screenshot"
                        src={screenshot}
                        width={1500}
                        height={803}
                        alt="The Store analytics page. In place of the figures it says: We couldn’t load your analytics. Try again in a few minutes. Below are a Try again button and an error reference."
                    />
                </section>
                <section className="finding" aria-labelledby="recorded-title">
                    <Text as="h4" id="recorded-title" weight="bold" size="md">
                        What Datadog recorded
                    </Text>
                    <dl className="recorded">
                        <dt>Error</dt>
                        <dd>{RECORDED_ERROR.message}</dd>
                        <dt>Request</dt>
                        <dd>
                            <code>{RECORDED_ERROR.endpoint}</code>
                        </dd>
                        <dt>Status</dt>
                        <dd>{RECORDED_ERROR.status}</dd>
                        <dt>Time</dt>
                        <dd>{startedAt}</dd>
                        <dt>Error ID</dt>
                        <dd>
                            <code>{RECORDED_ERROR.errorId}</code>
                        </dd>
                    </dl>
                </section>
                <section className="finding" aria-labelledby="changes-title">
                    <Text as="h4" id="changes-title" weight="bold" size="md">
                        What changed recently
                    </Text>
                    <p className="prose">
                        The dashboard was last released three days before the first report.
                        Nothing in it has changed since.
                    </p>
                </section>
            </section>

            <section className="release-section" aria-labelledby="decide-title">
                <Text as="h3" id="decide-title" weight="bold" size="lg">
                    Decide
                </Text>
                {submitted && <Score questions={INCIDENT_QUESTIONS} answers={answers} />}
                <QuestionList
                    questions={INCIDENT_QUESTIONS}
                    answers={answers}
                    submitted={submitted}
                    onAnswersChange={onAnswersChange}
                />
            </section>

            {submitted && (
                <section className="release-section" aria-labelledby="review-title">
                    <Text as="h3" id="review-title" weight="bold" size="lg">
                        A good message to the Backend team
                    </Text>
                    <blockquote className="message">
                        <p>
                            Since {startedAt}, customers see “We couldn’t load your analytics”
                            instead of their figures. Several have reported it.
                        </p>
                        <p>
                            Requests to <code>{RECORDED_ERROR.endpoint}</code> fail with status{' '}
                            {RECORDED_ERROR.status}. Example error ID:{' '}
                            <code>{RECORDED_ERROR.errorId}</code>
                        </p>
                        <p>
                            We haven’t released the dashboard in three days, so we don’t think
                            it’s on our side. Can you look into the analytics service?
                        </p>
                    </blockquote>
                </section>
            )}

            <div className="step-actions">
                <Button label="Back" onClick={onBack} />
                {submitted ? (
                    <Text>You’ve finished this step.</Text>
                ) : (
                    <>
                        <Button
                            label="Check answers"
                            type="submit"
                            isPrimary
                            isDisabled={!complete}
                        />
                        {!complete && (
                            <Text variant="secondary">Answer both questions to check them.</Text>
                        )}
                    </>
                )}
            </div>
        </form>
    );
}
