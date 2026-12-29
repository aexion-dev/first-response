import { Button, StatusPill, Text } from '#ui';
import { useState } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import type { ChangedFile, ReleaseOverview as Release } from './types';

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

/** How many changed files show before "View all". */
const FIRST_FILES = 4;

type Props = { release: Release };

export function ReleaseOverview({ release }: Props) {
    const state = STATE[release.state];
    const [showAll, setShowAll] = useState(false);
    const files = showAll ? release.files : release.files.slice(0, FIRST_FILES);
    // GitHub sends a limited number of files for very large pull requests.
    const missing = release.fileCount - release.files.length;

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
                {release.url && (
                    <Button href={release.url} isExternal label="Open in GitHub" />
                )}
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
                {files.map((file) => (
                    <FileChange key={file.path} file={file} />
                ))}
                {release.files.length > FIRST_FILES && (
                    <button
                        type="button"
                        className="text-button"
                        onClick={() => setShowAll(!showAll)}
                    >
                        {showAll ? 'Show fewer files' : `View all ${release.files.length} files`}
                    </button>
                )}
                {missing > 0 && (
                    <Text as="p" variant="secondary" marginTop="md">
                        {missing} more files are only shown in GitHub.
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
