import './App.css';

import { Spacing } from '@datadog/druids/layout/Spacing';
import { ProminentTabList } from '@datadog/druids/nav/ProminentTabList';
import { Text } from '@datadog/druids/typography/Text';
import { useCallback, useState } from 'react';

import { CodeUnderstanding } from './CodeUnderstanding';
import { ErrorSearch } from './ErrorSearch';
import type { Answers } from './analysis';
import { ReleaseLoader } from './ReleaseLoader';
import { ReleaseOverview } from './ReleaseOverview';

type View = 'release' | 'code' | 'errors';

const tabs: { value: View; label: string }[] = [
    { value: 'release', label: 'Release overview' },
    { value: 'code', label: 'Code understanding' },
    { value: 'errors', label: 'Captured errors' },
];

function readView(): View {
    const params = new URLSearchParams(window.location.search);
    // Links to a single error predate the tabs, so they still open the error search.
    if (params.has('errorId')) return 'errors';
    return tabs.find(({ value }) => value === params.get('view'))?.value ?? 'release';
}

function App() {
    const [view, setView] = useState(readView);
    // Kept here so answers survive a look at another tab. Nothing is saved.
    const [answers, setAnswers] = useState<Answers>({});

    const changeView = useCallback((next: View) => {
        const url = new URL(window.location.href);
        url.searchParams.delete('errorId');
        if (next === 'release') url.searchParams.delete('view');
        else url.searchParams.set('view', next);
        window.history.replaceState(null, '', url);
        setView(next);
    }, []);

    return (
        <Spacing as="main" padding="lg">
            <Text as="h1" size="xl" weight="bold" marginBottom="md">
                First Response
            </Text>
            <ProminentTabList
                tabs={tabs}
                selectedTab={view}
                onTabChange={changeView}
                marginBottom="lg"
            />
            {view === 'errors' ? (
                <ErrorSearch />
            ) : (
                <ReleaseLoader>
                    {(release) =>
                        view === 'release' ? (
                            <ReleaseOverview release={release} />
                        ) : (
                            <CodeUnderstanding
                                release={release}
                                answers={answers}
                                onAnswersChange={setAnswers}
                            />
                        )
                    }
                </ReleaseLoader>
            )}
        </Spacing>
    );
}

export default App;
