import type Browser from "webextension-polyfill";
import type Chrome from "./chrome-types/index.ts";

export type { Browser, Chrome };

export type BrowserAPI = typeof Browser;
export type ChromeAPI = typeof Chrome;

const globals = globalThis as {
  browser?: BrowserAPI & ChromeAPI;
  chrome?: BrowserAPI & ChromeAPI;
};

export const browser: BrowserAPI = (getAPI("browser") ?? getAPI("chrome"))!;

export const chrome: ChromeAPI = (getAPI("chrome") ?? getAPI("browser"))!;

/**
 * On pages with an element or a frame called `browser`, `globalThis.browser` can be that element or
 * frame. Those are inherited, and the extension APIs are own properties.
 */
function getAPI(name: keyof typeof globals) {
  // `Object.hasOwn` needs Chrome 93 or Safari 15.4.
  return Object.prototype.hasOwnProperty.call(globalThis, name)
    ? globals[name]
    : undefined;
}
