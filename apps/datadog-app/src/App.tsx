import './App.css';

import { Spacing } from '@datadog/druids/layout/Spacing';
import { useState } from 'react';

import { ErrorSearch } from './ErrorSearch';
import { getOwnership } from './ownership.backend';
import { getReleaseOverview } from './pullRequest.backend';
import { FirstResponse } from './shared/FirstResponse';

/** Links to a single error open the error search. */
function linksToErrors(): boolean {
    const params = new URLSearchParams(window.location.search);
    return params.has('errorId') || params.get('view') === 'errors';
}

function App() {
    const [showErrors, setShowErrors] = useState(linksToErrors);

    function toggleErrors() {
        const url = new URL(window.location.href);
        url.searchParams.delete('errorId');
        if (showErrors) url.searchParams.delete('view');
        else url.searchParams.set('view', 'errors');
        window.history.replaceState(null, '', url);
        setShowErrors(!showErrors);
    }

    return (
        <Spacing as="main" padding="lg">
            <FirstResponse
                loadRelease={getReleaseOverview}
                loadOwnership={getOwnership}
                errorSearch={{
                    isOpen: showErrors,
                    onToggle: toggleErrors,
                    content: <ErrorSearch />,
                }}
            />
        </Spacing>
    );
}

export default App;
