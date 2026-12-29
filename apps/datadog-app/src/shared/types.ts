export type ReviewStatus = 'approved' | 'changes_requested' | 'none';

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
    /** Null when readers can't open it. */
    url: string | null;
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

/** One part of the app, as recorded in Datadog's Software Catalog. */
export type CatalogEntry = {
    name: string;
    title: string;
    description: string;
    /** Null when nobody has claimed it. */
    owner: string | null;
    /** Names of the entries this one needs in order to work. */
    dependsOn: string[];
};
