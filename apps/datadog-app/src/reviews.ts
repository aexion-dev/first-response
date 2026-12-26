export type ReviewStatus = 'approved' | 'changes_requested' | 'none';

type Review = { state: string; user?: { login?: string } | null };

/**
 * Sums up reviews, given oldest first. Each person's latest decision counts,
 * a comment does not replace it, and any request for changes outweighs approvals.
 */
export function summarizeReviews(reviews: Review[]): ReviewStatus {
    const decisions = new Map<string, string>();
    for (const { state, user } of reviews) {
        const login = user?.login ?? 'unknown';
        if (state === 'DISMISSED') decisions.delete(login);
        else if (state === 'APPROVED' || state === 'CHANGES_REQUESTED') {
            decisions.set(login, state);
        }
    }
    const states = [...decisions.values()];
    if (states.includes('CHANGES_REQUESTED')) return 'changes_requested';
    return states.length > 0 ? 'approved' : 'none';
}
