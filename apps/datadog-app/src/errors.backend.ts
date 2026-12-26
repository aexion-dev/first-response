import { searchRUMEvents } from '@datadog/action-catalog/dd/rum';

import { isErrorId } from './errorId';

export type CapturedError = {
    eventId: string;
    errorId: string;
    timestamp: string;
    message: string;
    httpStatus: number | null;
    endpoint: string;
};

// Telemetry is untrusted input, so check every field instead of assuming its type.
const text = (value: unknown) =>
    typeof value === 'string' ? value.slice(0, 500) : '';

/** Finds errors the sample app reported in the last 7 days, newest first. */
export async function findErrors(errorId: string): Promise<CapturedError[]> {
    // Only a complete ID goes into the query, so the input cannot change what it searches.
    if (typeof errorId !== 'string' || (errorId && !isErrorId(errorId))) {
        throw new Error('The error ID is not valid.');
    }

    const response = await searchRUMEvents({
        inputs: {
            filter: {
                query: `@type:error service:sample-app @context.error_id:${errorId || '*'}`,
                from: 'now-7d',
                to: 'now',
            },
            sort: '-timestamp',
            page: { limit: 20 },
        },
    });
    if (response.meta?.status === 'timeout') {
        throw new Error('Datadog took too long to search. Try again.');
    }

    return (response.data ?? []).map((event) => {
        const { error, context } = event.attributes?.attributes ?? {};
        return {
            eventId: text(event.id),
            errorId: text(context?.error_id),
            timestamp: text(event.attributes?.timestamp),
            message: text(error?.message),
            httpStatus:
                typeof context?.http_status === 'number'
                    ? context.http_status
                    : null,
            endpoint: text(context?.endpoint),
        };
    });
}
