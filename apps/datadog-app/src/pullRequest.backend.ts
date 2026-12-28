import { get, listFiles, listReviews } from '@datadog/action-catalog/github/pulls';

import { GITHUB_CONNECTION_ID, PULL_REQUEST } from './config';
import { summarizeReviews, type ReviewStatus } from './reviews';

export type ChangedFile = {
    path: string;
    previousPath: string | null;
    status: string;
    additions: number;
    deletions: number;
    /** Missing for binary files and very large changes. */
    patch: string | null;
};

export type ReleaseOverview = {
    title: string;
    number: number;
    url: string;
    state: 'open' | 'draft' | 'merged' | 'closed';
    author: string;
    baseBranch: string;
    headBranch: string;
    /** The latest commit in the pull request. */
    headCommit: string;
    description: string;
    additions: number;
    deletions: number;
    fileCount: number;
    review: ReviewStatus;
    files: ChangedFile[];
};

/** Reads the pull request, its reviews and up to 100 changed files from GitHub. */
export async function getReleaseOverview(): Promise<ReleaseOverview> {
    const page = { ...PULL_REQUEST, per_page: 100 };
    // Datadog's build checks which connections an app uses, so each call must name it inline.
    const [{ data: pr }, { data: files }, { data: reviews }] = await Promise.all([
        get({ connectionId: GITHUB_CONNECTION_ID, inputs: PULL_REQUEST }),
        listFiles({ connectionId: GITHUB_CONNECTION_ID, inputs: page }),
        listReviews({ connectionId: GITHUB_CONNECTION_ID, inputs: page }),
    ]);

    return {
        title: pr.title,
        number: pr.number,
        url: pr.html_url,
        state: pr.merged ? 'merged' : pr.draft ? 'draft' : pr.state,
        author: pr.user.login,
        baseBranch: pr.base.ref,
        headBranch: pr.head.ref,
        headCommit: pr.head.sha,
        description: pr.body ?? '',
        additions: pr.additions,
        deletions: pr.deletions,
        fileCount: pr.changed_files,
        review: summarizeReviews(reviews),
        files: files.map((file) => ({
            path: file.filename,
            previousPath: file.previous_filename ?? null,
            status: file.status,
            additions: file.additions,
            deletions: file.deletions,
            patch: file.patch ?? null,
        })),
    };
}
