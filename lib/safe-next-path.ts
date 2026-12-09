// Accepts only same-origin absolute paths ("/foo"), never "//host" or "/\host".
export function safeNextPath(next: string | null | undefined, fallback = "/") {
  if (!next || !next.startsWith("/")) return fallback;
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
