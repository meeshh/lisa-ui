/** The code of a page that can't be loaded: the connection is gone, or an update replaced the file. */
export const isMissingCode = (error: unknown) =>
  error instanceof Error &&
  /dynamically imported module|importing a module script|error loading dynamically|unable to preload css/i.test(
    error.message,
  );

/**
 * What somebody can pass on about an error: what and where it was, when, and in which browser. The
 * address goes without its search and hash, where people type names.
 */
export function errorDetails(error: unknown, at = new Date()) {
  const what = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  // Some browsers begin the stack with the message again.
  const stack = error instanceof Error ? error.stack?.replace(`${what}\n`, "") : undefined;
  return [
    what,
    `Page: ${location.pathname}`,
    `Time: ${at.toISOString()}`,
    `Browser: ${navigator.userAgent}`,
    ...(stack ? ["", stack] : []),
  ].join("\n");
}
