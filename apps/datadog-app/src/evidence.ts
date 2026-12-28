export type Evidence = { path: string; quote: string };

type PatchedFile = { path: string; patch: string | null };

/**
 * Finds a quote in the new version of a changed file and returns its first line number,
 * or null when it is not there. Only indentation may differ. Removed lines never match.
 */
export function findQuote({ path, quote }: Evidence, files: PatchedFile[]): number | null {
    const patch = files.find((file) => file.path === path)?.patch;
    const wanted = quote.split('\n').map((line) => line.trim());
    if (!patch || !wanted.some(Boolean)) return null;

    const lines: { number: number; text: string }[] = [];
    let number = 0;
    for (const line of patch.split('\n')) {
        const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(line);
        if (hunk) number = Number(hunk[1]);
        else if (line.startsWith('+') || line.startsWith(' ')) {
            lines.push({ number: number++, text: line.slice(1).trim() });
        }
    }

    // Consecutive numbers keep a quote from matching across a gap between two hunks.
    const start = lines.findIndex((first, i) =>
        wanted.every(
            (text, offset) =>
                lines[i + offset]?.text === text &&
                lines[i + offset]?.number === first.number + offset,
        ),
    );
    return lines[start]?.number ?? null;
}
