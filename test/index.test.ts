import { afterEach, expect, test } from "bun:test";

const globals = globalThis as { browser?: unknown; chrome?: unknown };

afterEach(() => {
  delete globals.browser;
  delete globals.chrome;
});

let imports = 0;

/** Imports a fresh copy of the package in an environment with these globals. */
function load(environment: typeof globals) {
  Object.assign(globals, environment);
  return import(`../src/index.ts?${imports++}`) as Promise<
    typeof import("../src/index.ts")
  >;
}

const api = () => ({ runtime: { id: "extension-id" } });

test("both use the only namespace there is", async () => {
  const chrome = api();
  const onlyChrome = await load({ chrome });
  expect(onlyChrome.browser as unknown).toBe(chrome);
  expect(onlyChrome.chrome as unknown).toBe(chrome);

  delete globals.chrome;
  const browser = api();
  const onlyBrowser = await load({ browser });
  expect(onlyBrowser.browser as unknown).toBe(browser);
  expect(onlyBrowser.chrome as unknown).toBe(browser);
});

test("each uses its own namespace when there are two", async () => {
  const browser = { storage: {} };
  const chrome = api();
  const loaded = await load({ browser, chrome });
  expect(loaded.browser as unknown).toBe(browser);
  expect(loaded.chrome as unknown).toBe(chrome);
});

/** Named elements and frames are not on `globalThis` itself, but on an object it inherits from. */
async function loadOnPageWith(named: typeof globals, api: typeof globals) {
  const prototype = Object.getPrototypeOf(globals) as object;
  Object.setPrototypeOf(named, prototype);
  Object.setPrototypeOf(globals, named);
  try {
    return await load(api);
  } finally {
    Object.setPrototypeOf(globals, prototype);
  }
}

test.each([
  ["an element", { id: "browser", tagName: "DIV" }],
  [
    "a form or a same-origin frame with a `runtime` element",
    { id: "browser", runtime: { id: "hello", tagName: "INPUT" } },
  ],
  [
    "a cross-origin frame",
    {
      get runtime() {
        throw new DOMException("Blocked a frame", "SecurityError");
      },
    },
  ],
])("ignores %s, called `browser`", async (_, element) => {
  const chrome = api();
  const loaded = await loadOnPageWith({ browser: element }, { chrome });
  expect(loaded.browser as unknown).toBe(chrome);
  expect(loaded.chrome as unknown).toBe(chrome);
});

test("ignores an element called `chrome`", async () => {
  const browser = api();
  const element = { id: "chrome", tagName: "DIV" };
  const loaded = await loadOnPageWith({ chrome: element }, { browser });
  expect(loaded.browser as unknown).toBe(browser);
  expect(loaded.chrome as unknown).toBe(browser);
});

test("works on web pages in Safari, with only `browser` and no `runtime.id`", async () => {
  const page = { runtime: { sendMessage() {} } };
  const { browser, chrome } = await load({ browser: page });
  expect(browser as unknown).toBe(page);
  expect(chrome as unknown).toBe(page);
});

test("can be imported outside of an extension", async () => {
  const { browser, chrome } = await load({});
  expect(browser).toBeUndefined();
  expect(chrome).toBeUndefined();
});
