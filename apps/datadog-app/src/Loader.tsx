import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { Text } from '@datadog/druids/typography/Text';
import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';

type Props<T> = {
    /** What is loading, as it reads mid-sentence, such as "the pull request". */
    name: string;
    load: () => Promise<T>;
    /** Shown when loading fails. */
    problem: string;
    children: (data: T) => ReactNode;
};

/** Loads data once, and shows the loading and failure states. */
export function Loader<T>({ name, load, problem, children }: Props<T>) {
    const { data, error, isFetching, refetch } = useQuery({
        queryKey: [name],
        // Call it with no arguments. TanStack Query passes its own, and those cannot be sent
        // out of the frame Datadog runs the app in.
        queryFn: () => load(),
        retry: false,
    });

    // Backend errors include stack traces, which belong in the console, not on the page.
    useEffect(() => {
        if (error) console.error(error);
    }, [error]);

    if (data !== undefined) return children(data);
    if (error && !isFetching) {
        return (
            <div role="alert">
                <MessageBox level="danger" title={`Couldn’t load ${name}`} marginBottom="md">
                    {problem}
                </MessageBox>
                <Button label="Try again" onClick={() => void refetch()} />
            </div>
        );
    }
    return (
        <Text as="p" role="status">
            Loading {name}…
        </Text>
    );
}
