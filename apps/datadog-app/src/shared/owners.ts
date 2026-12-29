import type { CatalogEntry } from './types';

/** Who should act when a part breaks, from the point of view of one team. */
export type Responsibility = 'yours' | 'other' | 'unowned';

export function responsibility(entry: CatalogEntry, team: string): Responsibility {
    if (!entry.owner) return 'unowned';
    return entry.owner === team ? 'yours' : 'other';
}

/** Names that need more than capital letters. */
const TEAM_NAMES: Record<string, string> = { 'backend-team': 'Back-end Team' };

/** Turns a team handle such as "experience-engineering" into "Experience Engineering". */
export function teamName(handle: string): string {
    if (TEAM_NAMES[handle]) return TEAM_NAMES[handle];
    const words = handle.split('-');
    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const ORDER: Responsibility[] = ['yours', 'other', 'unowned'];

/** Puts the reader's own parts first and unowned parts last. */
export function sortForTeam(entries: CatalogEntry[], team: string): CatalogEntry[] {
    const rank = (entry: CatalogEntry) => ORDER.indexOf(responsibility(entry, team));
    return [...entries].sort((a, b) => rank(a) - rank(b));
}
