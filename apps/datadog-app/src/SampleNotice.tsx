import { MessageBox } from '@datadog/druids/misc/MessageBox';

import type { ReleaseOverview } from './pullRequest.backend';
import { sampleAnalysis } from './sampleAnalysis';

export function SampleNotice({ release }: { release: ReleaseOverview }) {
    return (
        <MessageBox level="warning" marginBottom="lg">
            <strong>Sample analysis.</strong> Prepared in advance for pull request #
            {release.number}. No AI ran to produce this page. The code behind it is checked
            against the pull request each time it loads.
            {!release.headCommit.startsWith(sampleAnalysis.commit) &&
                ' The pull request has changed since this was written, so parts may be out of date.'}
        </MessageBox>
    );
}
