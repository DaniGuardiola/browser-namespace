---
"browser-namespace": major
---

The package is now ESM only, and tools find it through `exports` in its `package.json`. Most bundlers need no changes. These need some:

- **Parcel 2**: add `"@parcel/resolver-default": { "packageExports": true }` to your project's `package.json`.
- **Jest**: set `transformIgnorePatterns` to `["/node_modules/(?!(.pnpm|browser-namespace)/)"]`, so that Babel transforms the package.
- **`require()` in Node.js**: use Node.js 20.19+ or 22.12+, or switch to `import()`.
- **TypeScript**: `moduleResolution` has to be `bundler`, `node16` or `nodenext`. The old `node` (or `node10`), which TypeScript 5 uses by default with `"module": "commonjs"`, can't find the package. If you bundle your extension, use `"module": "esnext"` with `"moduleResolution": "bundler"`. If your files compile to CommonJS, use `"module": "nodenext"` with TypeScript 5.8 or later.
