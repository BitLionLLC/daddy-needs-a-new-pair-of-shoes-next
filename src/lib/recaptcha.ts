import "server-only";

/**
 * Asks Google whether a checkbox token is good. False means the visitor should tick the box again.
 * Throws if RECAPTCHA_SECRET_KEY is missing or wrong, or if Google can't be reached.
 */
export async function isHuman(token: string): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) throw new Error("RECAPTCHA_SECRET_KEY is not set. See .env.example.");
  const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
    cache: "no-store",
    // Someone is watching a button, so give up quickly.
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`reCAPTCHA answered ${response.status}`);
  const result: { success: boolean; "error-codes"?: string[] } = await response.json();
  const codes = result["error-codes"] ?? [];
  // A problem with our settings, which ticking the box again won't fix.
  if (codes.some((code) => code.endsWith("-input-secret"))) throw new Error(`reCAPTCHA: ${codes.join(", ")}`);
  return result.success;
}
