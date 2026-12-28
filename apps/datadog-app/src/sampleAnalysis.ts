import type { Analysis } from './analysis';

const DASHBOARD = 'apps/sample-app/components/Dashboard.tsx';
const TOP_PRODUCTS = 'apps/sample-app/components/TopProducts.tsx';
const ANALYTICS_ROUTE = 'apps/sample-app/app/api/analytics/route.ts';
const PRODUCTS_ROUTE = 'apps/sample-app/app/api/top-products/route.ts';
const ANALYTICS = 'apps/sample-app/lib/analytics.ts';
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
};
