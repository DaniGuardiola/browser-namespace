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
  const browser = api();
  const chrome = api();
  const loaded = await load({ browser, chrome });
  expect(loaded.browser as unknown).toBe(browser);
  expect(loaded.chrome as unknown).toBe(chrome);
});

test('ignores a page element with id="browser"', async () => {
  const element = { id: "browser", tagName: "DIV" };
  const chrome = api();
  const { browser } = await load({ browser: element, chrome });
  expect(browser as unknown).toBe(chrome);
});

test('ignores a cross-origin frame with name="browser"', async () => {
  const frame = {
    get runtime() {
      throw new DOMException("Blocked a frame", "SecurityError");
    },
  };
  const chrome = api();
  const { browser } = await load({ browser: frame, chrome });
  expect(browser as unknown).toBe(chrome);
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
