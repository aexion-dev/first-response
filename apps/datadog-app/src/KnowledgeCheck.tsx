import { Button } from '@datadog/druids/form/Button';
import { Text } from '@datadog/druids/typography/Text';
import { useEffect, useRef, type FormEvent } from 'react';

import {
    isComplete,
    isCorrect,
    usableQuestions,
    type Answers,
} from './analysis';
import type { ReleaseOverview } from './pullRequest.backend';
import { sampleAnalysis } from './sampleAnalysis';
import { SampleNotice } from './SampleNotice';

type Props = {
    release: ReleaseOverview;
    answers: Answers;
    submitted: boolean;
    onAnswersChange: (answers: Answers) => void;
    onSubmit: () => void;
    onBack: () => void;
    onNext: () => void;
};

export function KnowledgeCheck({
    release,
    answers,
    submitted,
    onAnswersChange,
    onSubmit,
    onBack,
    onNext,
}: Props) {
    const questions = usableQuestions(sampleAnalysis.questions, release.files);
    const result = useRef<HTMLDivElement>(null);
    const complete = isComplete(questions, answers);

    useEffect(() => {
        if (submitted) result.current?.focus();
    }, [submitted]);

    function submit(event: FormEvent) {
        event.preventDefault();
        if (complete) onSubmit();
    }

    return (
        <form onSubmit={submit} aria-labelledby="check-title">
            <SampleNotice release={release} />
            <Text as="h2" id="check-title" size="xl" weight="bold" marginBottom="md">
                Check your understanding
            </Text>
            {questions.length === 0 && (
                <Text as="p">
                    The code behind these questions has changed, so the check is
                    unavailable.
                </Text>
            )}
            {submitted && (
                <div className="result focus-target" ref={result} tabIndex={-1}>
                    <Text as="h3" size="lg" weight="bold">
                        {questions.filter((q) => isCorrect(q, answers)).length} of{' '}
                        {questions.length} answers right
                    </Text>
                </div>
            )}

            {questions.map((question, index) => (
                <section
                    key={question.id}
                    className="finding"
                    aria-labelledby={`question-${question.id}`}
                >
                    <Text
                        as="h3"
                        id={`question-${question.id}`}
                        size="md"
                        weight="bold"
                    >
                        {index + 1}. {question.prompt}
                    </Text>
                    <fieldset disabled={submitted}>
                        <legend className="visually-hidden">
                            Answer to question {index + 1}
                        </legend>
                        {question.options.map((text, i) => {
                            const chosen = answers[question.id] === i;
                            const right = submitted && i === question.correctOption;
                            const wrong = submitted && chosen && !right;
                            return (
                                <label
                                    key={text}
                                    className={`choice${right ? ' choice-right' : ''}${wrong ? ' choice-wrong' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name={question.id}
                                        checked={chosen}
                                        onChange={() =>
                                            onAnswersChange({ ...answers, [question.id]: i })
                                        }
                                    />
                                    <span>{text}</span>
                                    {/* The words carry the meaning. Color only supports them. */}
                                    {right && <strong>✓ Correct answer</strong>}
                                    {wrong && <strong>✗ Your answer</strong>}
                                </label>
                            );
                        })}
                    </fieldset>
                    {submitted && (
                        <p className="prose explanation">
                            <strong>
                                {isCorrect(question, answers) ? 'Right.' : 'Not quite.'}
                            </strong>{' '}
                            {question.explanation}
                        </p>
                    )}
                </section>
            ))}

            <div className="step-actions">
                <Button label="Back" onClick={onBack} />
                {submitted || questions.length === 0 ? (
                    <Button label="Continue" isPrimary onClick={onNext} />
                ) : (
                    <>
                        <Button
                            label="Check answers"
                            type="submit"
                            isPrimary
                            isDisabled={!complete}
                        />
                        <Button label="Skip for now" onClick={onNext} />
                        {!complete && (
                            <Text variant="secondary">
                                Answer every question to check them.
                            </Text>
                        )}
                    </>
                )}
            </div>
        </form>
    );
}
