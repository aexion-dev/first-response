import { expect, test } from 'vitest';

import { findQuote } from './evidence';

const files = [
    {
        path: 'a.ts',
        patch: [
            '@@ -1,3 +1,3 @@',
            ' const first = 1;',
            '-const removed = 2;',
            '+  const added = 2;',
            ' const third = 3;',
            '@@ -40,2 +40,3 @@ function later() {',
            ' const later = 4;',
            '+const last = 5;',
            '\\ No newline at end of file',
        ].join('\n'),
    },
    { path: 'image.png', patch: null },
];
const find = (quote: string, path = 'a.ts') => findQuote({ path, quote }, files);

test('returns the line number in the new version', () => {
    expect(find('const first = 1;')).toBe(1);
    expect(find('const added = 2;')).toBe(2);
    expect(find('const last = 5;')).toBe(41);
});

test('matches several lines in a row, but not across a gap', () => {
    expect(find('const added = 2;\n    const third = 3;')).toBe(2);
    expect(find('const third = 3;\nconst later = 4;')).toBeNull();
});

test('rejects quotes that are removed, partial, invented or empty', () => {
    expect(find('const removed = 2;')).toBeNull();
    expect(find('const added')).toBeNull();
    expect(find('const invented = 9;')).toBeNull();
    expect(find(' \n ')).toBeNull();
});

test('rejects the wrong file and files without a preview', () => {
    expect(find('const first = 1;', 'b.ts')).toBeNull();
    expect(find('const first = 1;', 'image.png')).toBeNull();
});
