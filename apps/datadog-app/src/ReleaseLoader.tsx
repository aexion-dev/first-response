import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { Text } from '@datadog/druids/typography/Text';
import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';

import { getReleaseOverview, type ReleaseOverview } from './pullRequest.backend';

type Props = { children: (release: ReleaseOverview) => ReactNode };

/** Loads the pull request for the tabs that need it. */
export function ReleaseLoader({ children }: Props) {
    const { data, error, isFetching, refetch } = useQuery({
        queryKey: ['release'],
        queryFn: () => getReleaseOverview(),
        retry: false,
    });

    // Backend errors include stack traces, which belong in the console, not on the page.
    useEffect(() => {
        if (error) console.error(error);
    }, [error]);

    if (data) return children(data);
    if (error && !isFetching) {
        return (
            <div role="alert">
                <MessageBox
                    level="danger"
                    title="Couldn’t load the pull request"
                    marginBottom="md"
                >
                    GitHub or the Datadog connection didn’t respond as expected.
                </MessageBox>
                <Button label="Try again" onClick={() => void refetch()} />
            </div>
        );
    }
    return (
        <Text as="p" role="status">
            Loading the pull request…
        </Text>
    );
}
