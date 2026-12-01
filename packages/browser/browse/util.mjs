/**
 * Small things every browser command shares: where progress goes, how an
 * error is told in one line, and opening a page.
 */

/** The default log: one line on stderr, so stdout stays the command's answer. */
export const toStderr = (message) => process.stderr.write(message + "\n");

/** The first line of an error: Playwright's go on for a page of call log. */
export const firstLine = (err) => String(err?.message ?? err).split("\n")[0];

/**
 * Open `url` in `page`, wait for it to load, then for the network to go quiet
 * for up to `idle` ms (a page that polls never does). Returns the HTTP status,
 * or `error`, the first line of why it didn't load.
 *
 * @returns {Promise<{ status: number | null, error: string | null }>}
 */
export async function goto(page, url, { timeout = 30000, idle = 2500 } = {}) {
  try {
    const res = await page.goto(url, { waitUntil: "load", timeout });
    await page.waitForLoadState("networkidle", { timeout: idle }).catch(() => {});
    return { status: res?.status() ?? null, error: null };
  } catch (err) {
    return { status: null, error: firstLine(err) };
  }
}
