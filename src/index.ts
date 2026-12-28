import type Browser from "webextension-polyfill";
import type Chrome from "./chrome-types/index.ts";

export type { Browser, Chrome };

export type BrowserAPI = typeof Browser;
export type ChromeAPI = typeof Chrome;

const globals = globalThis as {
  browser?: BrowserAPI & ChromeAPI;
  chrome?: BrowserAPI & ChromeAPI;
};

// `runtime.id` can't be required here: web pages that can message the extension don't have it, and
// in Safari they only have `browser`.
const fallback = (globals.chrome ?? globals.browser)!;

export const browser: BrowserAPI = hasBrowserAPI()
  ? globals.browser!
  : fallback;

export const chrome: ChromeAPI = fallback;

/**
 * In content scripts, `globalThis.browser` can also be a page element with `id="browser"`, or a
 * frame with `name="browser"`. Reading `runtime` from a frame of another origin throws.
 */
function hasBrowserAPI(): boolean {
  try {
    return Boolean(globals.browser?.runtime?.id);
  } catch {
    return false;
  }
}
