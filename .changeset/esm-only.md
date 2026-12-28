---
"browser-namespace": major
---

The package is now ESM only. Bundlers can load it as before. If you load it with `require()`, use Node.js 20.19+ or 22.12+, or switch to `import()`.

In TypeScript, `moduleResolution` has to be `bundler`, `node16` or `nodenext`. The old `node` (or `node10`), which TypeScript 5 uses by default with `"module": "commonjs"`, can't find the package. If you bundle your extension, use `"module": "esnext"` with `"moduleResolution": "bundler"`. If your files compile to CommonJS, use `"module": "nodenext"` with TypeScript 5.8 or later.
