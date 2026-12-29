type Props = { title: string; heading: 'h2' | 'h3'; errorId: string; onRetry: () => void };

export function ErrorMessage({ title, heading: Heading, errorId, onRetry }: Props) {
  return (
    <div className="message" role="alert">
      <Heading>{title}</Heading>
      <p>Try again in a few minutes.</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
      <p className="reference">
        Error reference <code data-testid="error-id">{errorId}</code>
      </p>
    </div>
  );
}
