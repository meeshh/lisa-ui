/**
 * Copies a text, also one that is still being fetched: Safari only allows it when copying starts
 * right at the click, so the promise is handed over instead of being waited for.
 */
export async function copyText(text: string | Promise<string>) {
  try {
    if (typeof text === "string") await navigator.clipboard.writeText(text);
    else {
      const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
      // Copying may be refused before it looks at the text; a failure there is the caller's.
      blob.catch(() => null);
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    }
    return true;
  } catch {
    return false;
  }
}
