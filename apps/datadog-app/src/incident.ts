import type { Question } from './analysis';

/**
 * One real run of the sample app's simulated API outage, as Datadog recorded it.
 * It is saved here so the exercise works the same way every time.
 */
export const RECORDED_ERROR = {
    message: 'Analytics API request failed with status 503',
    endpoint: '/api/analytics',
    status: 503,
    timestamp: '2026-12-28T20:38:51.495Z',
    errorId: '2550f2a9-3818-452c-a5bb-f2d33c0384cc',
};

export const INCIDENT_QUESTIONS: Question[] = [
    {
        id: 'cause',
        prompt: 'What’s the most likely cause?',
        options: [
            'The customers’ internet connections failed',
            'The dashboard code is broken',
            'The analytics service is down',
        ],
        correctOption: 2,
        explanation:
            'Status 503 is the analytics service saying it’s unavailable. The dashboard did its job by showing a clear error, and it hasn’t changed in three days. A failed connection wouldn’t return a status at all, and it’s unlikely to affect several customers at once.',
    },
    {
        id: 'action',
        prompt: 'What do you do?',
        options: [
            'Fix the dashboard',
            'Escalate to the Backend team',
            'Wait and see if it clears up',
        ],
        correctOption: 1,
        explanation:
            'The Backend team owns the analytics service, so only they can bring it back. Changing the dashboard wouldn’t help, and waiting leaves customers without their figures while nobody works on it. Escalating with evidence is the right call here, not a failure to fix it yourself.',
    },
];
