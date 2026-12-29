import { Button, StatusPill, Text } from '#ui';

import { MY_TEAM } from './config';
import { responsibility, sortForTeam, teamName } from './owners';
import type { CatalogEntry } from './types';

const ACTION = {
    yours: { label: 'Your team', level: 'success', advice: 'Fix it.' },
    other: { label: 'Another team', level: 'default', advice: 'Escalate, with evidence.' },
    unowned: { label: 'No owner', level: 'danger', advice: 'Agree on an owner before this ships.' },
} as const;

type Props = {
    entries: CatalogEntry[];
    onBack: () => void;
    onNext: () => void;
};

export function Ownership({ entries, onBack, onNext }: Props) {
    const parts = sortForTeam(entries, MY_TEAM);
    const titles = new Map(parts.map(({ name, title }) => [name, title]));

    return (
        <article aria-labelledby="ownership-title">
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
                    <Text as="p" className="prose" marginBottom="md">
                        Your current team is: <strong>{teamName(MY_TEAM)}</strong>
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
                                        size="lg"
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
                <Button label="Continue" isPrimary onClick={onNext} />
            </div>
        </article>
    );
}
