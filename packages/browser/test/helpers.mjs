/**
 * What the package's tests share.
 */
import { launch } from "../browse/playwright.mjs";

/**
 * A browser to drive, or the test skipped when none can launch. It never
 * installs Playwright or downloads a browser, so `npm test` leaves the machine
 * as it found it: with no Playwright in the project, beside the package or in
 * Keyline's cache, the browser tests skip.
 */
export async function browserOrSkip(t) {
  try {
    return await launch({ install: false, log: () => {} });
  } catch (err) {
    t.skip(`no browser could launch: ${String(err?.message ?? err).split("\n")[0]}`);
    return null;
  }
}
