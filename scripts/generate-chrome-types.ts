// Generates src/chrome-types from the installed version of @types/chrome, which
// declares its types as globals. Here they are exported instead. To update them:
//
//   bun update --latest @types/chrome
//   bun run generate:chrome-types

const SOURCE = new URL("../node_modules/@types/chrome/", import.meta.url);
const OUTPUT = new URL("../src/chrome-types/", import.meta.url);

const REFERENCES = `\
/// <reference path="./har-format/index.d.ts" />
/// <reference path="./chrome-cast/index.d.ts" />
`;

/** `Window.chrome`, `Window.browser` and `browser`. */
const GLOBALS =
  /^\/+\n\/\/ Global object\n[^]*?(?=^declare namespace chrome \{$)/gm;

/** Any other top-level statement or reference, since it could add a global. */
const UNEXPECTED =
  /^(?!type \w|declare namespace chrome \{$)(?:\w|\/\/\/ <).*/m;

function removeOnce(text: string, part: string | RegExp): string {
  const pieces = text.split(part);
  if (pieces.length !== 2) {
    throw new Error(
      `Expected to find this once, not ${pieces.length - 1} times:\n${part}`,
    );
  }
  return pieces.join("");
}

export function generateChromeTypes(
  chrome: string,
  chromeCast: string,
): string {
  const types = [
    removeOnce(removeOnce(chrome, REFERENCES), GLOBALS),
    chromeCast,
  ]
    .join("\n")
    .replaceAll(/\bHARFormat(Entry|Log)\b/g, "$1");

  const unexpected = UNEXPECTED.exec(types);
  if (unexpected)
    throw new Error(`Unexpected top-level statement:\n${unexpected[0]}`);

  return `import type { Entry, Log } from "har-format";\n${types}\nexport type { chrome as default };\n`;
}

export async function generateFromInstalled(): Promise<string> {
  const read = (path: string) => Bun.file(new URL(path, SOURCE)).text();
  const { version } = JSON.parse(await read("package.json")) as {
    version: string;
  };
  const types = generateChromeTypes(
    await read("index.d.ts"),
    await read("chrome-cast/index.d.ts"),
  );
  return `// Generated from @types/chrome ${version} by scripts/generate-chrome-types.ts. Do not edit.\n${types}`;
}

if (import.meta.main) {
  await Bun.write(new URL("index.ts", OUTPUT), await generateFromInstalled());
  await Bun.write(
    new URL("LICENSE", OUTPUT),
    Bun.file(new URL("LICENSE", SOURCE)),
  );
}
