import './App.css';

import { Spacing } from '@datadog/druids/layout/Spacing';
import { ProminentTabList } from '@datadog/druids/nav/ProminentTabList';
import { Text } from '@datadog/druids/typography/Text';
import { useCallback, useState } from 'react';

import { ErrorSearch } from './ErrorSearch';
import { ReleaseOverview } from './ReleaseOverview';

type View = 'release' | 'errors';

const tabs: { value: View; label: string }[] = [
    { value: 'release', label: 'Release overview' },
    { value: 'errors', label: 'Captured errors' },
];

function readView(): View {
    const params = new URLSearchParams(window.location.search);
    // Links to a single error predate the tabs, so they still open the error search.
    return params.get('view') === 'errors' || params.has('errorId')
        ? 'errors'
        : 'release';
}

function App() {
    const [view, setView] = useState(readView);

    const changeView = useCallback((next: View) => {
        const url = new URL(window.location.href);
        url.searchParams.delete('errorId');
        if (next === 'errors') url.searchParams.set('view', 'errors');
        else url.searchParams.delete('view');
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
            {view === 'release' ? <ReleaseOverview /> : <ErrorSearch />}
        </Spacing>
    );
}

export default App;
