import { Button } from '@datadog/druids/form/Button';
import { MessageBox } from '@datadog/druids/misc/MessageBox';
import { StatusPill } from '@datadog/druids/pills/StatusPill';
import { Text } from '@datadog/druids/typography/Text';

import { MY_TEAM } from './config';
import { responsibility, sortForTeam, teamName } from './owners';
import type { CatalogEntry } from './ownership.backend';

const ACTION = {
    yours: { label: 'Yours', level: 'success', advice: 'Fix it.' },
    other: { label: 'Another team’s', level: 'default', advice: 'Escalate, with evidence.' },
    unowned: { label: 'No owner', level: 'danger', advice: 'Agree on an owner before this ships.' },
} as const;

type Props = {
    entries: CatalogEntry[];
    finished: boolean;
    onFinish: () => void;
    onBack: () => void;
};

export function Ownership({ entries, finished, onFinish, onBack }: Props) {
    const parts = sortForTeam(entries, MY_TEAM);
    const titles = new Map(parts.map(({ name, title }) => [name, title]));

    return (
        <article aria-labelledby="ownership-title">
            <MessageBox level="warning" marginBottom="lg">
                <strong>Demo teams.</strong> Owners are read from Datadog’s Software Catalog,
                but the teams are made up for this demo.
            </MessageBox>
            <Text as="h2" id="ownership-title" size="xl" weight="bold" marginBottom="md">
                Who owns what
            </Text>

            {parts.length === 0 ? (
                <Text as="p">
                    The Software Catalog has no entries for this app, so there are no owners
                    to show.
                </Text>
            ) : (
                <>
                    <Text as="p" className="prose">
                        If something breaks, this is who acts. Your current team is:{' '}
                        <strong>{teamName(MY_TEAM)}</strong>
                    </Text>
                    {parts.map((part) => {
                        const action = ACTION[responsibility(part, MY_TEAM)];
                        const needs = part.dependsOn.flatMap((name) => titles.get(name) ?? []);
                        return (
                            <section
                                key={part.name}
                                className="finding"
                                aria-labelledby={`part-${part.name}`}
                            >
                                <div className="finding-title">
                                    <Text
                                        as="h3"
                                        id={`part-${part.name}`}
                                        size="md"
                                        weight="bold"
                                    >
                                        {part.title}
                                    </Text>
                                    <StatusPill level={action.level} isSoft>
                                        {action.label}
                                    </StatusPill>
                                </div>
                                <p className="prose">{part.description}</p>
                                <p className="prose">
                                    <strong>Owner:</strong>{' '}
                                    {part.owner ? teamName(part.owner) : 'Nobody yet'}
                                </p>
                                {needs.length > 0 && (
                                    <p className="prose">
                                        <strong>Relies on:</strong> {needs.join(', ')}
                                    </p>
                                )}
                                <p className="prose">
                                    <strong>{part.owner ? 'If it breaks:' : 'What to do now:'}</strong>{' '}
                                    {action.advice}
                                </p>
                            </section>
                        );
                    })}
                </>
            )}

            <div className="step-actions">
                <Button label="Back" onClick={onBack} />
                {finished ? (
                    <Text role="status">You’ve finished this step.</Text>
                ) : (
                    <Button label="Finish" isPrimary onClick={onFinish} />
                )}
            </div>
        </article>
    );
}
