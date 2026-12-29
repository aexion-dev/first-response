import { isCorrect, type Answers } from '@shared/analysis';
import { AppName } from '@shared/AppName';
import { INCIDENTS } from '@shared/incidents';

import { Button } from '../ui';
import './completed.css';

/** What each incident practiced, by incident ID. */
const PRACTICED: Record<string, { title: string; right: string; missed: string }> = {
    'analytics-outage': {
        title: 'The whole dashboard went down',
        right: 'It wasn’t your release, so you escalated to the Back-end Team.',
        missed: 'It wasn’t your release. Escalate to the Back-end Team, who own the service that failed.',
    },
    'rejected-request': {
        title: 'A quick fix broke the analytics',
        right: 'It was your release, so you undid it.',
        missed: 'It was your release. Undo it first, so customers get their analytics back.',
    },
    'top-products-outage': {
        title: 'Only Top Products failed',
        right: 'You escalated, and said the rest of the dashboard still works.',
        missed: 'Escalate to the Back-end Team, and say the rest of the dashboard still works.',
    },
};

/** Fewer right answers than this gets a heading that doesn't claim they're ready. */
const READY_SCORE = 4;

type Props = { answers: Answers; onBack: () => void; onStartOver: () => void };

export function Completed({ answers, onBack, onStartOver }: Props) {
    const questions = INCIDENTS.flatMap((incident) => incident.questions);
    const score = questions.filter((question) => isCorrect(question, answers)).length;

    return (
        <div className="completed">
            <AppName as="span" />
            <h1>
                {score >= READY_SCORE
                    ? 'You’re ready for the on-call'
                    : 'Good practice for the real thing'}
            </h1>
            <p>
                You answered{' '}
                <strong>
                    {score} of {questions.length}
                </strong>{' '}
                questions right across three incidents.
            </p>

            <h2>What you practiced</h2>
            <ul className="practiced">
                {INCIDENTS.map(({ id, questions }) => {
                    const { title, right, missed } = PRACTICED[id];
                    const passed = questions.every((question) => isCorrect(question, answers));
                    return (
                        <li key={id} className={passed ? 'practiced-right' : 'practiced-missed'}>
                            <span aria-hidden="true">{passed ? '✓' : '✕'}</span>
                            <div>
                                <h3>
                                    {title}
                                    <span className="visually-hidden">
                                        {passed ? ', right' : ', not quite'}
                                    </span>
                                </h3>
                                <p>{passed ? right : missed}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>

            <h2>About this project</h2>
            <p>
                First Response helps people who ship code with AI prepare to own it in production.
                It also runs inside Datadog, using live pull requests and service owners.
            </p>
            <p>
                This demo uses a real pull request and real recorded errors. The store, the teams
                and the customer reports are made up. It isn’t an official Datadog product.
            </p>

            <div className="completed-actions">
                <Button label="Back" onClick={onBack} />
                <Button label="Start over" isPrimary onClick={onStartOver} />
            </div>
        </div>
    );
}
