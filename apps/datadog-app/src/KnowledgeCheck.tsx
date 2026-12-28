import { Button } from '@datadog/druids/form/Button';
import { Text } from '@datadog/druids/typography/Text';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { isComplete, isCorrect, type Answers, type Question } from './analysis';

type Props = {
    questions: Question[];
    answers: Answers;
    onAnswersChange: (answers: Answers) => void;
    onLeave: () => void;
};

export function KnowledgeCheck({ questions, answers, onAnswersChange, onLeave }: Props) {
    const [submitted, setSubmitted] = useState(false);
    const result = useRef<HTMLDivElement>(null);
    const complete = isComplete(questions, answers);

    useEffect(() => {
        if (submitted) result.current?.focus();
    }, [submitted]);

    function submit(event: FormEvent) {
        event.preventDefault();
        if (complete) setSubmitted(true);
    }

    function restart() {
        onAnswersChange({});
        setSubmitted(false);
    }

    return (
        <form onSubmit={submit}>
            {submitted && (
                <div className="result focus-target" ref={result} tabIndex={-1}>
                    <Text as="h3" size="lg" weight="bold" marginBottom="xs">
                        {questions.filter((q) => isCorrect(q, answers)).length} of{' '}
                        {questions.length} answers right
                    </Text>
                    <p className="prose">
                        This covers these questions about this change only. It doesn’t
                        show whether someone is ready to be on call, and it isn’t saved.
                    </p>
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
                        {question.options.map((text, i) => (
                            <label key={text} className="choice">
                                <input
                                    type="radio"
                                    name={question.id}
                                    checked={answers[question.id] === i}
                                    onChange={() =>
                                        onAnswersChange({ ...answers, [question.id]: i })
                                    }
                                />
                                <span>{text}</span>
                                {submitted && i === question.correctOption && (
                                    <strong>Correct answer</strong>
                                )}
                            </label>
                        ))}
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

            <div className="check-actions">
                {submitted ? (
                    <Button label="Start again" isPrimary onClick={restart} />
                ) : (
                    <Button
                        label="Check answers"
                        type="submit"
                        isPrimary
                        isDisabled={!complete}
                    />
                )}
                <Button label="Back to scenarios" onClick={onLeave} />
                {!submitted && !complete && (
                    <Text variant="secondary">Answer every question first.</Text>
                )}
            </div>
        </form>
    );
}
