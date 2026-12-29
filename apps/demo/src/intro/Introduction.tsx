import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import { AppName } from '@shared/AppName';
import type { ReleaseOverview } from '@shared/types';

import { Button } from '../ui';
import { BuildScreen } from './BuildScreen';
import './introduction.css';
import { StoreDashboard } from './StoreDashboard';

type Screen = 'scenario' | 'build' | 'submit';

const TITLES: Record<Screen, string> = {
    scenario: 'You ship a feature. Then it breaks.',
    build: 'Ask AI to build it',
    submit: 'Ready to ship?',
};

type Props = { pullRequest: ReleaseOverview; onFinish: () => void };

/** Sets the scene: a store dashboard, a feature to add, and a pull request to submit. */
export function Introduction({ pullRequest, onFinish }: Props) {
    const [screen, setScreen] = useState<Screen>('scenario');
    const title = useRef<HTMLHeadingElement>(null);
    const showSubmit = useCallback(() => setScreen('submit'), []);

    // Moves readers to the new text whenever the story moves on.
    const shown = useRef(screen);
    useEffect(() => {
        if (shown.current === screen) return;
        shown.current = screen;
        window.scrollTo(0, 0);
        title.current?.focus({ preventScroll: true });
    }, [screen]);

    const content: Record<Screen, ReactNode> = {
        scenario: (
            <>
                <p>
                    You’re an experience engineer at an online store. This is the analytics
                    dashboard your customers use every day.
                </p>
                <p>
                    They keep asking for one thing: <strong>which products sell best?</strong>
                </p>
                <p>The back-end engineers have already set up a top product feed, but it's up to you to design the panel and ship the completed feature.</p>
                <div className="intro-actions">
                    <Button label="Build the feature" isPrimary onClick={() => setScreen('build')} />
                </div>
            </>
        ),
        build: <BuildScreen onBack={() => setScreen('scenario')} onBuilt={showSubmit} />,
        submit: (
            <>
                <p>
                    Top Products is on the dashboard and your code works, but if it breaks this afternoon, would you know how to handle the on-call?
                </p>
                <div className="pull-request">
                    <strong>{pullRequest.title}</strong>
                    <span>
                        {pullRequest.fileCount} files changed, {pullRequest.additions} lines added,{' '}
                        {pullRequest.deletions} removed
                    </span>
                    <span>All tests passed</span>
                </div>
                <p>First Response prepares you for what happens <i>after</i> your code is shipped.</p>
                <div className="intro-actions">
                    <Button label="Back" onClick={() => setScreen('build')} />
                    <Button label="Start First Response" isPrimary onClick={onFinish} />
                </div>
            </>
        ),
    };

    return (
        <div className="intro">
            <div className="intro-story">
                <AppName as="span" />
                <h1 key={screen} ref={title} tabIndex={-1}>
                    {TITLES[screen]}
                </h1>
                {content[screen]}
            </div>
            <StoreDashboard hasTopProducts={screen === 'submit'} />
        </div>
    );
}
