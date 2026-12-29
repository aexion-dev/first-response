import type { Question } from './analysis';
import analyticsOutage from './assets/analytics-outage.png';
import rejectedRequest from './assets/rejected-request.png';
import topProductsOutage from './assets/top-products-outage.png';

/**
 * The incidents follow the Top Products release in the pull request under review, and each
 * tests one of its scenarios. The errors and screenshots come from real runs of that pull
 * request, saved here so the exercise works the same way every time. The second run used a
 * throwaway copy with a planted mistake. The customer reports and release history are made up.
 */
export type Incident = {
    id: string;
    /** The scenario in the analysis that this incident tests. */
    scenario: string;
    alert: string;
    screenshot: { src: string; width: number; height: number; alt: string };
    /** When Datadog recorded the error. */
    timestamp: string;
    errorId: string;
    /** What the run showed, apart from the time and error ID. */
    recorded: { label: string; value: string }[];
    questions: Question[];
    message: { title: string; paragraphs: (startedAt: string) => string[] };
};

const outageErrorId = '6825ff07-171a-4740-8928-63194dd5117a';
const rejectedErrorId = '49a23d46-22f0-4861-85ff-7d5f278dd136';
const productsErrorId = 'eecb0f95-8165-41bc-b908-02b31752dc70';

// Customers see the same thing in the first two, so only the evidence tells them apart.
const screenshot = {
    width: 1500,
    height: 803,
    alt: 'The Store analytics page. In place of the analytics and Top Products it says: We couldn’t load your analytics. Try again in a few minutes. Below are a Try again button and an error reference.',
};

export const INCIDENTS: Incident[] = [
    {
        id: 'analytics-outage',
        scenario: 'load-order',
        alert: 'You released Top Products this morning, and it worked. This afternoon, several customers say they can’t see it, or any of their analytics.',
        screenshot: { ...screenshot, src: analyticsOutage },
        timestamp: '2026-12-28T21:47:34.581Z',
        errorId: outageErrorId,
        recorded: [
            { label: 'Error', value: 'Analytics API request failed with status 503' },
            { label: 'Main analytics', value: 'Requested, and failed' },
            { label: 'Top Products', value: 'Never requested' },
        ],
        questions: [
            {
                id: 'outage-cause',
                prompt: 'What’s the most likely cause?',
                options: [
                    'The Top Products release broke the dashboard',
                    'The analytics service is down',
                    'The Top Products service is down',
                ],
                correctOption: 1,
                explanation:
                    'Status 503 comes from the analytics service. Top Products only loads after the main analytics, so it’s missing because the page never asked for it. It also worked all morning after your release.',
            },
            {
                id: 'outage-action',
                prompt: 'What do you do first?',
                options: [
                    'Undo the Top Products release',
                    'Wait and see if it clears up',
                    'Escalate to the Backend Team',
                ],
                correctOption: 2,
                explanation:
                    'The Backend Team owns the analytics service, so only they can bring it back. Undoing your release would remove a working feature and leave the analytics broken. Waiting leaves customers without their analytics while nobody works on it.',
            },
        ],
        message: {
            title: 'A good message to the Backend Team',
            paragraphs: (startedAt) => [
                `Since ${startedAt}, customers see “We couldn’t load your analytics” instead of their analytics. Several have reported it.`,
                `Requests to /api/analytics fail with status 503. Example error ID: ${outageErrorId}`,
                'We released Top Products this morning and it worked until then, so we don’t think that’s the cause. Can you look into the analytics service?',
            ],
        },
    },
    {
        id: 'rejected-request',
        scenario: 'shared-code',
        alert: 'You released a small fix to change the period Top Products covers. Ten minutes later, customers say all their analytics are gone.',
        screenshot: { ...screenshot, src: rejectedRequest },
        timestamp: '2026-12-28T21:48:26.299Z',
        errorId: rejectedErrorId,
        recorded: [
            { label: 'Error', value: 'Analytics API request failed with status 400' },
            { label: 'Main analytics', value: 'Requested, and rejected' },
            { label: 'Top Products', value: 'Never requested' },
        ],
        questions: [
            {
                id: 'rejected-cause',
                prompt: 'What’s the most likely cause?',
                options: [
                    'The Top Products fix also changed how the main analytics are requested',
                    'The analytics service is down again',
                    'The customers’ internet connections failed',
                ],
                correctOption: 0,
                explanation:
                    'Status 400 means the service answered, but didn’t accept the request. The dashboard makes that request, and it broke right after your fix. Your fix edited lib/client.ts, which requests both Top Products and the main analytics.',
            },
            {
                id: 'rejected-action',
                prompt: 'What do you do first?',
                options: [
                    'Escalate to the Backend Team',
                    'Undo the release, then fix it properly',
                    'Release another quick fix',
                ],
                correctOption: 1,
                explanation:
                    'Your team owns the dashboard, so this one is yours. Undoing the release is the quickest safe way to bring the analytics back. The Backend Team’s service is working, and another rushed fix could break something else.',
            },
        ],
        message: {
            title: 'A good update for your team',
            paragraphs: (startedAt) => [
                `Since ${startedAt}, customers can’t see their analytics. Our latest release caused it: the fix for Top Products also changed how the main analytics are requested.`,
                `Requests to /api/analytics are rejected with status 400. Example error ID: ${rejectedErrorId}`,
                'I’m undoing the release now. Before we release again, I’ll test the main analytics as well as Top Products.',
            ],
        },
    },
    {
        id: 'top-products-outage',
        scenario: 'panel-failure',
        alert: 'You haven’t released anything in a week. Several customers say the Top Products panel shows an error.',
        screenshot: {
            src: topProductsOutage,
            width: 1500,
            height: 1931,
            alt: 'The Store analytics page. The totals, the Daily visitors chart and the Channels table all show. In the Top Products panel it says: We couldn’t load your Top Products. Try again in a few minutes. Below are a Try again button and an error reference.',
        },
        timestamp: '2026-12-28T22:44:08.438Z',
        errorId: productsErrorId,
        recorded: [
            { label: 'Error', value: 'Top Products API request failed with status 503' },
            { label: 'Main analytics', value: 'Requested, and loaded' },
            { label: 'Top Products', value: 'Requested, and failed' },
        ],
        questions: [
            {
                id: 'products-cause',
                prompt: 'What’s the most likely cause?',
                options: [
                    'The analytics service is down',
                    'The Top Products panel has a bug',
                    'The Top Products service is down',
                ],
                correctOption: 2,
                explanation:
                    'Status 503 comes from the Top Products service this time. The main analytics loaded, so the analytics service is working. The panel did its job by showing a clear error, and it hasn’t changed in a week.',
            },
            {
                id: 'products-action',
                prompt: 'What do you do first?',
                options: [
                    'Escalate to the Backend Team as a full outage',
                    'Escalate to the Backend Team, and say only Top Products is affected',
                    'Undo the Top Products release',
                ],
                correctOption: 1,
                explanation:
                    'The Backend Team owns the Top Products service. Telling them the rest of the dashboard works helps them judge how urgent it is and where to look. Calling it a full outage could send them to the wrong service, and undoing your release wouldn’t bring theirs back.',
            },
        ],
        message: {
            title: 'A good message to the Backend Team',
            paragraphs: (startedAt) => [
                `Since ${startedAt}, customers see “We couldn’t load your Top Products” in the Top Products panel. The rest of the dashboard works.`,
                `Requests to /api/top-products fail with status 503. Example error ID: ${productsErrorId}`,
                'We haven’t released anything in a week, so we don’t think it’s on our side. Can you look into the Top Products service?',
            ],
        },
    },
];
