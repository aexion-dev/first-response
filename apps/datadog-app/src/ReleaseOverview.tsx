import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { StatusPill } from '@datadog/druids/pills/StatusPill';
import { Text } from '@datadog/druids/typography/Text';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import {
    getReleaseOverview,
    type ChangedFile,
    type ReleaseOverview as Release,
} from './pullRequest.backend';

const STATE = {
    open: { label: 'Open', level: 'success' },
    draft: { label: 'Draft', level: 'default' },
    merged: { label: 'Merged', level: 'default' },
    closed: { label: 'Closed', level: 'danger' },
} as const;

const REVIEW = {
    approved: 'Approved',
    changes_requested: 'Changes requested',
    none: 'No decision yet',
};

// Headings sit below the "Description" heading, and links leave the embedded frame.
const markdown: Components = {
    h1: 'h4',
    h2: 'h4',
    h3: 'h5',
    a: ({ href, children }) => (
        <a href={href} target="_blank" rel="noreferrer">
            {children}
        </a>
    ),
};

export function ReleaseOverview() {
    const { data, error, isFetching, refetch } = useQuery({
        queryKey: ['release'],
        queryFn: () => getReleaseOverview(),
        retry: false,
    });

    // Backend errors include stack traces, which belong in the console, not on the page.
    useEffect(() => {
        if (error) console.error(error);
    }, [error]);

    if (data) return <Overview release={data} />;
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

function Overview({ release }: { release: Release }) {
    const state = STATE[release.state];
    const hidden = release.fileCount - release.files.length;

    return (
        <article aria-labelledby="release-title">
            <header className="release-header">
                <div>
                    <Text
                        as="h2"
                        id="release-title"
                        size="xl"
                        weight="bold"
                        marginBottom="xs"
                    >
                        {release.title}{' '}
                        <Text as="span" size="inherit" variant="secondary">
                            #{release.number}
                        </Text>
                    </Text>
                    <Text as="p" variant="secondary">
                        {release.author} wants to merge{' '}
                        <code>{release.headBranch}</code> into{' '}
                        <code>{release.baseBranch}</code>
                    </Text>
                </div>
                <Button href={release.url} isExternal label="Open in GitHub" />
            </header>

            <dl className="release-facts">
                <Fact label="Status">
                    <StatusPill level={state.level} isSoft>
                        {state.label}
                    </StatusPill>
                </Fact>
                <Fact label="Review">{REVIEW[release.review]}</Fact>
                <Fact label="Tests">Not connected</Fact>
                <Fact label="Size">
                    {release.fileCount} files, {release.additions} lines added,{' '}
                    {release.deletions} removed
                </Fact>
            </dl>

            <section className="release-section" aria-labelledby="about-title">
                <Text as="h3" id="about-title" weight="bold" size="lg">
                    Description
                </Text>
                {release.description ? (
                    <div className="description">
                        {/* Anyone who can open a pull request can write this text. Raw HTML is
                            not rendered, and images are dropped so they cannot track viewers. */}
                        <Markdown
                            remarkPlugins={[remarkGfm]}
                            components={markdown}
                            disallowedElements={['img']}
                        >
                            {release.description}
                        </Markdown>
                    </div>
                ) : (
                    <Text as="p" variant="secondary">
                        The author didn’t write a description.
                    </Text>
                )}
            </section>

            <section className="release-section" aria-labelledby="files-title">
                <Text as="h3" id="files-title" weight="bold" size="lg">
                    Changed files
                </Text>
                {release.files.map((file) => (
                    <FileChange key={file.path} file={file} />
                ))}
                {hidden > 0 && (
                    <Text as="p" variant="secondary" marginTop="md">
                        {hidden} more files are only shown in GitHub.
                    </Text>
                )}
            </section>
        </article>
    );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <dt>{label}</dt>
            <dd>{children}</dd>
        </div>
    );
}

function lineClass(line: string) {
    if (line.startsWith('+')) return 'line-added';
    if (line.startsWith('-')) return 'line-removed';
    if (line.startsWith('@@')) return 'line-position';
    return undefined;
}

function FileChange({ file }: { file: ChangedFile }) {
    return (
        <details className="file">
            <summary>
                <code>{file.path}</code>
                <span className="file-status">
                    {file.status}
                    {file.previousPath && ` from ${file.previousPath}`}
                </span>
                <span className="file-size">
                    +{file.additions} −{file.deletions}
                </span>
            </summary>
            {file.patch ? (
                <pre tabIndex={0} aria-label={`Changes in ${file.path}`}>
                    {file.patch.split('\n').map((line, i) => (
                        <span key={i} className={lineClass(line)}>
                            {line || ' '}
                        </span>
                    ))}
                </pre>
            ) : (
                <Text as="p" variant="secondary" margin="md">
                    GitHub didn’t provide a preview of this change.
                </Text>
            )}
        </details>
    );
}
