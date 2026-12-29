import { Button } from '@datadog/druids/form/Button';
import { InputText } from '@datadog/druids/form/InputText';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { Table } from '@datadog/druids/table/Table';
import { Text } from '@datadog/druids/typography/Text';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useId, useState } from 'react';

import { isErrorId } from './errorId';
import { findErrors, type CapturedError } from './errors.backend';

const time = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium',
});

const columns = [
    {
        Header: 'Time',
        id: 'timestamp',
        accessor: (e: CapturedError) =>
            e.timestamp ? time.format(new Date(e.timestamp)) : 'Unknown',
    },
    { Header: 'Error', id: 'message', accessor: (e: CapturedError) => e.message },
    {
        Header: 'HTTP status',
        id: 'httpStatus',
        // The sample app sends 0 when no response arrived, and nothing when no request was involved.
        accessor: (e: CapturedError) =>
            e.httpStatus === null ? 'Not a request' : e.httpStatus || 'No response',
    },
    { Header: 'Endpoint', id: 'endpoint', accessor: (e: CapturedError) => e.endpoint },
    { Header: 'Error ID', id: 'errorId', accessor: (e: CapturedError) => e.errorId },
];

/** The searched ID lives in the URL, so a search can be shared as a link. */
function saveToUrl(errorId: string) {
    const url = new URL(window.location.href);
    if (errorId) url.searchParams.set('errorId', errorId);
    else url.searchParams.delete('errorId');
    window.history.replaceState(null, '', url);
}

export function ErrorSearch() {
    const inputId = useId();
    const [errorId, setErrorId] = useState(
        () => new URLSearchParams(window.location.search).get('errorId') ?? '',
    );
    const [draft, setDraft] = useState(errorId);

    const isValid = !errorId || isErrorId(errorId);
    const { data, error, isFetching, refetch } = useQuery({
        queryKey: ['errors', errorId],
        queryFn: () => findErrors(errorId),
        enabled: isValid,
        retry: false,
    });

    // Backend errors include stack traces, which belong in the console, not on the page.
    useEffect(() => {
        if (error) console.error(error);
    }, [error]);

    return (
        <section aria-labelledby="errors-title">
            <Text
                as="h2"
                id="errors-title"
                size="lg"
                weight="bold"
                marginBottom="xs"
            >
                Captured errors
            </Text>
            <Text as="p" variant="secondary" marginBottom="lg">
                Errors the sample app reported to Datadog in the last 7 days.
            </Text>

            <form
                className="search"
                onSubmit={(e) => {
                    e.preventDefault();
                    const next = draft.trim();
                    saveToUrl(next);
                    if (next !== errorId) setErrorId(next);
                    else if (isValid) void refetch();
                }}
            >
                <div className="search-field">
                    <label htmlFor={inputId}>
                        <Text as="span" size="sm" weight="bold">
                            Error ID
                        </Text>
                    </label>
                    <InputText
                        id={inputId}
                        isFullWidth
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Leave empty to show all"
                    />
                </div>
                <Button
                    type="submit"
                    level="featured"
                    label="Search"
                    isLoading={isFetching}
                />
            </form>

            <div aria-live="polite">
                {!isValid ? (
                    <MessageBox level="warning" title="Check the error ID">
                        Copy the full error reference from the sample app, such
                        as a03a1724-ee52-422a-8727-464e79471768.
                    </MessageBox>
                ) : error ? (
                    <MessageBox level="danger" title="Couldn’t load errors">
                        Datadog didn’t return a result. Search again in a
                        moment.
                    </MessageBox>
                ) : !data ? (
                    <Text as="p">Searching Datadog…</Text>
                ) : data.length === 0 ? (
                    <MessageBox title="No matching errors">
                        A new error can take a minute to become searchable.
                    </MessageBox>
                ) : (
                    <Table
                        columns={columns}
                        data={data}
                        getRowId={(e: CapturedError) => e.eventId}
                    />
                )}
            </div>
        </section>
    );
}
