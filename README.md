# browser-namespace

One typed `browser` object for extensions that still support Chrome 147 or older.

```ts
import { browser } from "browser-namespace";

await browser.storage.local.set({ theme: "dark" });
```

Firefox and Safari have the extension APIs under `browser`. Chrome only does since version 148, and before that they are only under `chrome`. This package gives you the one that exists.

```bash
npm i browser-namespace
```

## Do you need it?

Yes, if your extension supports:

- Chrome 147 or older, or another browser based on those versions of Chromium.
- Chrome 151 or older, if your manifest has a `devtools_page`. Those extensions [didn't get `browser` until Chrome 152](https://developer.chrome.com/docs/extensions/develop/concepts/browser-namespace).

Otherwise, skip this package and use the global `browser`. Set [`minimum_chrome_version`](https://developer.chrome.com/docs/extensions/reference/manifest/minimum-chrome-version) to `"148"` (or `"152"`) in your manifest, and get the types from [`@types/chrome`](https://www.npmjs.com/package/@types/chrome).

## What it doesn't do

It doesn't add missing APIs or change how they work, unlike [webextension-polyfill](https://github.com/mozilla/webextension-polyfill). For example, `runtime.onMessage` listeners can't answer by returning a promise in Chrome 147 or older (151 or older with a `devtools_page`). Call `sendResponse` and return `true` instead.

The types include APIs that only some browsers have, so check that they exist before you use them.

## Chrome-only APIs

For those, there is a `chrome` object with its own types:

```ts
import { chrome } from "browser-namespace";

await chrome.debugger.attach({ tabId }, "1.3");
```

## Types

`Browser` and `Chrome` have the types that the APIs use:

```ts
import type { Browser, Chrome } from "browser-namespace";

function onConnect(port: Browser.Runtime.Port) {}
function attach(target: Chrome.debugger.Debuggee) {}
```

`BrowserAPI` and `ChromeAPI` are the types of the `browser` and `chrome` objects.

The types come from [`@types/webextension-polyfill`](https://www.npmjs.com/package/@types/webextension-polyfill) and [`@types/chrome`](https://www.npmjs.com/package/@types/chrome), without the globals that `@types/chrome` declares. If you set `lib` in your `tsconfig.json`, include `"dom"` or turn on `skipLibCheck`, because some of these APIs use DOM types.
