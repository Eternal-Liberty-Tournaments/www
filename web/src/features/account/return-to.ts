// Where to go after signing in: the page the person was on when they pressed "Sign in". Pure helpers, unit-tested.

/** Only same-site paths are allowed (no "//host", no "https://…"), and never back to the account page itself. */
export function safeReturnPath(value: string | null | undefined, accountPath: string): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value === accountPath || value.startsWith(`${accountPath}?`) || value === accountPath.replace(/\/$/, "")) return null;
  return value;
}

/** "/account/?next=%2Fevents%2F" for the header link. */
export const signInHref = (accountPath: string, currentPath: string) =>
  safeReturnPath(currentPath, accountPath) ? `${accountPath}?next=${encodeURIComponent(currentPath)}` : accountPath;
