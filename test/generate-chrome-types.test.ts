import { expect, test } from "bun:test";
import {
  generateChromeTypes,
  generateFromInstalled,
} from "../scripts/generate-chrome-types.ts";

// The parts of @types/chrome that the generator changes.
const chrome = `\
/// <reference path="./har-format/index.d.ts" />
/// <reference path="./chrome-cast/index.d.ts" />

type Helper<T> = T;

////////////////////
// Global object
////////////////////
interface Window {
    chrome: typeof chrome;

    /** Cross-browser alias of {@link chrome}. */
    browser: typeof chrome;
}

declare var browser: typeof chrome;

declare namespace chrome {
    export namespace devtools.network {
        function getHAR(): Promise<HARFormatLog>;
    }
}
`;

const chromeCast = `\
declare namespace chrome {
    export namespace cast {}
}
`;

test("exports the types and removes the globals", () => {
  expect(generateChromeTypes(chrome, chromeCast)).toBe(`\
import type { Entry, Log } from "har-format";

type Helper<T> = T;

declare namespace chrome {
    export namespace devtools.network {
        function getHAR(): Promise<Log>;
    }
}

declare namespace chrome {
    export namespace cast {}
}

export type { chrome as default };
`);
});

test.each([
  [
    "the globals are not where they used to be",
    chrome.replace("// Global object", "// Globals"),
  ],
  ["the references change", chrome.replace("chrome-cast", "cast")],
  ["there is a new reference", `${chrome}/// <reference types="node" />\n`],
  ["there is a new global", `${chrome}declare var browser2: typeof chrome;\n`],
  ["there is a new global block", `${chrome}declare global {}\n`],
])("fails if %s", (_, changed) => {
  expect(() => generateChromeTypes(changed, chromeCast)).toThrow();
});

test("the types in src are the generated ones", async () => {
  const current = await Bun.file(
    new URL("../src/chrome-types/index.ts", import.meta.url),
  ).text();
  // Not toBe, which would print both files.
  expect(current === (await generateFromInstalled())).toBeTrue();
});
