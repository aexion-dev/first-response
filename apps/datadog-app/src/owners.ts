import type { CatalogEntry } from './ownership.backend';

/** Who should act when a part breaks, from the point of view of one team. */
export type Responsibility = 'yours' | 'other' | 'unowned';

export function responsibility(entry: CatalogEntry, team: string): Responsibility {
    if (!entry.owner) return 'unowned';
    return entry.owner === team ? 'yours' : 'other';
}

/** Turns a team handle such as "backend-team" into "Backend team". */
export function teamName(handle: string): string {
    const words = handle.replace(/-/g, ' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
}

const ORDER: Responsibility[] = ['yours', 'other', 'unowned'];

/** Puts the reader's own parts first and unowned parts last. */
export function sortForTeam(entries: CatalogEntry[], team: string): CatalogEntry[] {
    const rank = (entry: CatalogEntry) => ORDER.indexOf(responsibility(entry, team));
    return [...entries].sort((a, b) => rank(a) - rank(b));
}
