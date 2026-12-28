import { Text } from '@datadog/druids/typography/Text';
import { useEffect, useRef } from 'react';

import { isCorrect, type Answers, type Question } from './analysis';

type ListProps = {
    questions: Question[];
    answers: Answers;
    /** Locks the answers and shows which were right. */
    submitted: boolean;
    onAnswersChange: (answers: Answers) => void;
};

export function QuestionList({
    questions,
    answers,
    submitted,
    onAnswersChange,
}: ListProps) {
    return questions.map((question, index) => (
        <section
            key={question.id}
            className="finding"
            aria-labelledby={`question-${question.id}`}
        >
            <Text as="h4" id={`question-${question.id}`} size="md" weight="bold">
                {index + 1}. {question.prompt}
            </Text>
            <fieldset disabled={submitted}>
                <legend className="visually-hidden">Answer to question {index + 1}</legend>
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
                    <strong>{isCorrect(question, answers) ? 'Right.' : 'Not quite.'}</strong>{' '}
                    {question.explanation}
                </p>
            )}
        </section>
    ));
}

type ScoreProps = { questions: Question[]; answers: Answers };

/** Takes focus when it appears, so everyone lands on the result. */
export function Score({ questions, answers }: ScoreProps) {
    const result = useRef<HTMLDivElement>(null);
    useEffect(() => result.current?.focus(), []);

    return (
        <div className="result focus-target" ref={result} tabIndex={-1}>
            <Text as="h4" size="lg" weight="bold">
                {questions.filter((q) => isCorrect(q, answers)).length} of {questions.length}{' '}
                answers right
            </Text>
        </div>
    );
}
