"use client";
import { copyText } from "@lisa-ui/utils/clipboard";
import { Check, Copy } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode, useState } from "react";
import { Button } from "./button.tsx";
import { PageMessage, type PageMessageProps } from "./page-message.tsx";

export interface ErrorBoundaryProps {
  /** What it shows instead. Without it, an `ErrorMessage` with a way to try again. */
  fallback?: (failure: { error: unknown; retry: () => void }) => ReactNode;
  /** It draws again by itself once this changes, such as the address of the page. */
  resetKey?: unknown;
  /** To report it. React writes it to the console already. */
  onError?: (error: unknown, info: ErrorInfo) => void;
  children: ReactNode;
}
interface State {
  failed: { error: unknown } | null;
}
/**
 * Keeps an error while drawing one part from taking the rest with it. It goes around a part, a page
 * or the whole app. Errors in events and requests don't come here.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  override state: State = { failed: null };
  static getDerivedStateFromError(error: unknown): State {
    return { failed: { error } };
  }
  override componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }
  override componentDidUpdate(before: ErrorBoundaryProps, { failed }: State) {
    // Not when it broke with this very change, or it would go on forever.
    if (failed && this.state.failed && !Object.is(before.resetKey, this.props.resetKey))
      this.retry();
  }
  retry = () => this.setState({ failed: null });
  override render() {
    const { failed } = this.state;
    if (!failed) return this.props.children;
    const { fallback } = this.props;
    if (fallback) return fallback({ error: failed.error, retry: this.retry });
    return <ErrorMessage onRetry={this.retry} />;
  }
}

export interface ErrorMessageProps extends Omit<PageMessageProps, "title" | "more"> {
  title?: ReactNode;
  /** Puts "Try again" before the other `actions`. */
  onRetry?: () => void;
  /** For whoever looks after the app, folded away: `errorDetails` of `@lisa-ui/utils/errors`. */
  details?: string;
  labels?: { retry?: string; details?: string; copy?: string; copied?: string };
}
/** Says that something stopped working, and the way on. A screen reader reads it out at once. */
export const ErrorMessage = ({
  title = "This part stopped working",
  level = 2,
  onRetry,
  details,
  labels,
  actions,
  children = "Everything around it still works.",
  ...props
}: ErrorMessageProps) => (
  <PageMessage
    role="alert"
    title={title}
    level={level}
    actions={
      onRetry || actions ? (
        <>
          {onRetry ? (
            <Button variant="primary" onClick={onRetry}>
              {labels?.retry ?? "Try again"}
            </Button>
          ) : null}
          {actions}
        </>
      ) : null
    }
    more={details ? <Details text={details} labels={labels} /> : null}
    {...props}
  >
    {children}
  </PageMessage>
);

function Details({ text, labels }: { text: string; labels: ErrorMessageProps["labels"] }) {
  const [copied, setCopied] = useState(false);
  return (
    <details className="mt-4 w-full text-start">
      <summary className="mx-auto w-fit cursor-pointer rounded-sm text-soft hover:text-ink">
        {labels?.details ?? "Technical details"}
      </summary>
      <div className="panel mt-3 grid grid-cols-[minmax(0,1fr)] justify-items-start gap-3 p-3">
        <pre
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard has to scroll it
          tabIndex={0}
          dir="ltr"
          className="max-h-48 w-full overflow-auto font-mono text-[0.85em] break-words whitespace-pre-wrap"
        >
          {text}
        </pre>
        <Button size="small" onClick={async () => setCopied(await copyText(text))}>
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          <span role="status">
            {copied ? (labels?.copied ?? "Copied") : (labels?.copy ?? "Copy")}
          </span>
        </Button>
      </div>
    </details>
  );
}
