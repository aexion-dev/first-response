import type { Analysis } from './analysis';

const DASHBOARD = 'apps/sample-app/components/Dashboard.tsx';
const TOP_PRODUCTS = 'apps/sample-app/components/TopProducts.tsx';
const ANALYTICS_ROUTE = 'apps/sample-app/app/api/analytics/route.ts';
const PRODUCTS_ROUTE = 'apps/sample-app/app/api/top-products/route.ts';
const ANALYTICS = 'apps/sample-app/lib/analytics.ts';
const CLIENT = 'apps/sample-app/lib/client.ts';
const USE_API_DATA = 'apps/sample-app/lib/useApiData.ts';

/** Prepared in advance for one pull request. No AI service is called. */
export const sampleAnalysis: Analysis = {
    pullRequest: 1,
    commit: 'ccd9281',
    summary:
        'This change adds a Top products panel to the store dashboard. The panel loads its own data once the main figures are on screen. It also shares some code with the main figures, so a change made for one can affect the other.',
    findings: [
        {
            id: 'panel-failure',
            title: 'If Top products breaks, the rest of the dashboard keeps working',
            customerSees:
                'An error message and a Try again button inside the Top products panel. The main figures, chart and channels still work.',
            nextStep:
                'Treat it as a problem with one feature, not a full outage, and say so if you ask another team for help.',
            basis: 'seen',
            evidence: [
                {
                    note: 'Top products loads its own data, separately from the main figures.',
                    path: TOP_PRODUCTS,
                    quote: "const { state, reload } = useApiData('/api/top-products', query);",
                },
                {
                    note: 'Top products has its own error message.',
                    path: TOP_PRODUCTS,
                    quote: 'title="We couldn’t load your top products"',
                },
            ],
        },
        {
            id: 'load-order',
            title: 'If the main figures fail, Top products disappears too',
            customerSees:
                'One error message in place of the main figures, the chart, the channels and Top products.',
            nextStep:
                'Deal with the main figures first. Datadog won’t show a Top products error, but that doesn’t mean Top products is healthy. The page never asked for its data.',
            basis: 'seen',
            evidence: [
                {
                    note: 'Top products only appears after the main figures have loaded.',
                    path: DASHBOARD,
                    quote: '<TopProducts query={state.last.query} />',
                },
                {
                    note: 'The main figures have their own error message.',
                    path: DASHBOARD,
                    quote: 'title="We couldn’t load your analytics"',
                },
            ],
        },
        {
            id: 'shared-code',
            title: 'A fix for Top products could break the main figures',
            customerSees:
                'Wrong or missing figures across the dashboard, not only in Top products.',
            nextStep:
                'After any change to lib/api.ts or lib/analytics.ts, including one made by AI, test the main figures as well as Top products.',
            basis: 'seen',
            evidence: [
                {
                    note: 'The main figures are sent by respond(), a function in lib/api.ts.',
                    path: ANALYTICS_ROUTE,
                    quote: "return respond(request, ['analytics'], getAnalytics);",
                },
                {
                    note: 'Top products is sent by the same function.',
                    path: PRODUCTS_ROUTE,
                    quote: "return respond(request, ['analytics', 'products'], getTopProducts);",
                },
                {
                    note: 'Top products is calculated from the main figures.',
                    path: ANALYTICS,
                    quote: 'const { orders: total } = getAnalytics(range, region, now).totals;',
                },
            ],
        },
        {
            id: 'status-zero',
            title: 'Status 0 in Datadog means no reply arrived',
            customerSees: 'The same error message as any other failure.',
            nextStep:
                'Find out whether other customers are affected. If it’s only one, their connection may be the cause. If it’s many, contact whoever runs the service. An error with status 200 is different: a reply arrived, but the app couldn’t read it. That one also goes to whoever runs the service.',
            basis: 'seen',
            evidence: [
                {
                    note: 'When no reply arrives, there is no status, so the app records 0.',
                    path: USE_API_DATA,
                    quote: 'http_status: api?.status ?? 0,',
                },
                {
                    note: 'When a reply arrives but can’t be read, the app keeps its real status.',
                    path: CLIENT,
                    quote: "throw new ApiError(endpoint, response.status, crypto.randomUUID(), 'sent a reply that could not be read');",
                },
            ],
        },
        {
            id: 'slow-response',
            title: 'A very slow Top products service could go unnoticed',
            customerSees: 'A loading placeholder that may never finish, with no error message.',
            nextStep:
                'Ask whoever runs the hosting whether very slow requests are cut off. Then slow the service down in a test and watch the panel.',
            basis: 'assumption',
            evidence: [
                {
                    note: 'The app cancels a request when the filters change or the panel closes. It sets no time limit here.',
                    path: USE_API_DATA,
                    quote: 'return () => controller.abort();',
                },
            ],
        },
        {
            id: 'reporting',
            title: 'Customers could see an error that Datadog never receives',
            customerSees: 'An error message with a reference, while Datadog shows nothing.',
            nextStep:
                'Cause a test error in each place the app runs, then look up its reference under Captured errors. The code that sends errors to Datadog is in lib/rum.ts, which isn’t part of this change.',
            basis: 'assumption',
            evidence: [
                {
                    note: 'The app passes each error to a separate function that sends it to Datadog.',
                    path: USE_API_DATA,
                    quote: 'reportError(error, {',
                },
            ],
        },
    ],
    questions: [
        {
            id: 'only-products-fail',
            prompt: 'The service behind Top products goes down. Datadog shows status 503, meaning the service is unavailable. Everything else works. What does a customer see after refreshing the page?',
            options: [
                'An error message in place of the whole dashboard',
                'The last top products that loaded, with no sign of a problem',
                'An error in the Top products panel, with the other figures working',
                'An empty Top products panel, with no error',
            ],
            correctOption: 2,
            basedOn: {
                path: TOP_PRODUCTS,
                quote: "const { state, reload } = useApiData('/api/top-products', query);",
            },
            explanation:
                'Top products loads separately, so when it fails, the figures around it aren’t affected. This is a problem with one feature, not a full outage.',
        },
        {
            id: 'main-figures-fail',
            prompt: 'A customer opens the dashboard and the main figures fail to load. Datadog shows an error for them, but none for Top products. What does that tell you about Top products?',
            options: [
                'Nothing yet, because the page never asked for its data',
                'It’s working, or Datadog would show an error',
                'It’s broken, and Datadog lost the error',
                'It’s still loading, and will appear soon',
            ],
            correctOption: 0,
            basedOn: {
                path: DASHBOARD,
                quote: '<TopProducts query={state.last.query} />',
            },
            explanation:
                'Top products waits for the main figures. They never loaded, so it had no chance to work or fail. Check it again once the main figures are back.',
        },
        {
            id: 'shared-change',
            prompt: 'You ask AI to fix an error in Top products, and it edits lib/api.ts. What should you check before shipping?',
            options: [
                'Only Top products, because that’s what you asked it to fix',
                'Top products and the main figures',
                'Only the wording of the error message',
                'Nothing more, if the AI says the fix works',
            ],
            correctOption: 1,
            basedOn: {
                path: ANALYTICS_ROUTE,
                quote: "return respond(request, ['analytics'], getAnalytics);",
            },
            explanation:
                'The main figures depend on lib/api.ts too. A fix that works for Top products can still break the rest of the dashboard.',
        },
        {
            id: 'status-zero',
            prompt: 'A customer reports an error in Top products. Datadog recorded status 0, meaning no reply arrived from the service. What should you do first?',
            options: [
                'Tell the customer their internet connection is the problem',
                'Report a full outage',
                'Close the report, because 0 means nothing went wrong',
                'Find out whether other customers are affected',
            ],
            correctOption: 3,
            basedOn: {
                path: CLIENT,
                quote: "throw new ApiError(endpoint, response.status, crypto.randomUUID(), 'sent a reply that could not be read');",
            },
            explanation:
                'Status 0 can’t tell you which side the problem is on. One affected customer points to their connection. Many point to the service, so contact whoever runs it.',
        },
    ],
};
