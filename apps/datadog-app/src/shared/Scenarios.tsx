import { StatusPill, Text } from '#ui';

import { checkBasis, type Finding } from './analysis';
import { CodeQuote } from './CodeQuote';
import type { ReleaseOverview } from './types';
import { sampleAnalysis } from './sampleAnalysis';

const BASIS = {
    seen: { label: 'Verified in code', level: 'success' },
    assumption: { label: 'Assumption', level: 'default' },
    unsupported: { label: 'Code not found', level: 'danger' },
} as const;

type Props = { release: ReleaseOverview };

export function Scenarios({ release }: Props) {
    // Assumptions stay in the analysis but are hidden for now.
    const scenarios = sampleAnalysis.findings.filter(({ basis }) => basis === 'seen');

    return (
        <article aria-labelledby="code-title">
            <Text as="h2" id="code-title" size="xl" weight="bold" marginBottom="md">
                What could go wrong with this change
            </Text>
            <Text as="p" className="prose">
                {sampleAnalysis.summary}
            </Text>
            <section className="release-section" aria-labelledby="findings-title">
                <Text as="h3" id="findings-title" weight="bold" size="lg">
                    Scenarios
                </Text>
                {scenarios.map((finding) => (
                    <FindingCard key={finding.id} finding={finding} release={release} />
                ))}
            </section>
        </article>
    );
}

function FindingCard({ finding, release }: { finding: Finding; release: ReleaseOverview }) {
    const basis = BASIS[checkBasis(finding, release.files)];

    return (
        <section
            className={finding.basis === 'assumption' ? 'finding assumption' : 'finding'}
            aria-labelledby={`finding-${finding.id}`}
        >
            <div className="finding-title">
                <Text as="h4" id={`finding-${finding.id}`} weight="bold" size="lg">
                    {finding.title}
                </Text>
                <StatusPill level={basis.level} isSoft>
                    {basis.label}
                </StatusPill>
            </div>
            <p className="prose">
                <strong>What customers see:</strong> {finding.customerSees}
            </p>
            <p className="prose">
                <strong>
                    {finding.basis === 'assumption' ? 'How to find out:' : 'What to do:'}
                </strong>{' '}
                {finding.nextStep}
            </p>

            <details className="finding-code">
                <summary>Show the code behind this</summary>
                {finding.evidence.map((item) => (
                    <CodeQuote
                        key={item.path + item.quote}
                        evidence={item}
                        release={release}
                    />
                ))}
            </details>
        </section>
    );
}
