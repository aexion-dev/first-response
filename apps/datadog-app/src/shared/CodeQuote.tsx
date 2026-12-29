import type { ExplainedCode } from './analysis';
import { PULL_REQUEST } from './config';
import { findQuote } from './evidence';
import type { ReleaseOverview } from './types';

type Props = { evidence: ExplainedCode; release: ReleaseOverview };

/** A plain description, then the quote with the line it was found on. The link opens that exact version in GitHub. */
export function CodeQuote({ evidence, release }: Props) {
    const line = findQuote(evidence, release.files);
    const { owner, repo } = PULL_REQUEST;
    const url = `https://github.com/${owner}/${repo}/blob/${release.headCommit}/${evidence.path}#L${line}`;

    return (
        <figure className="quote">
            <span>{evidence.note}</span>
            <code>{evidence.quote}</code>
            <figcaption>
                {line === null ? (
                    `Not found in ${evidence.path}`
                ) : release.url === null ? (
                    `${evidence.path}, line ${line}`
                ) : (
                    <a href={url} target="_blank" rel="noreferrer">
                        {evidence.path}, line {line}
                    </a>
                )}
            </figcaption>
        </figure>
    );
}
