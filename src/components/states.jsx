import { Button } from "./Button";
import { Spinner } from "./Spinner";
import { getErrorMessage } from "./errors";

export function LoadingState({ label = "Loading" }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 px-4 py-12 text-ink-soft">
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  );
}

// An empty list is not an error. Say what is missing and what to do next.
export function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <p className="text-base font-semibold text-ink">{title}</p>
      {message && <p className="max-w-md text-sm text-ink-soft">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Couldn't load this" }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <p className="text-base font-semibold text-danger">{title}</p>
      <p className="max-w-md text-sm text-ink-soft">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-2" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
