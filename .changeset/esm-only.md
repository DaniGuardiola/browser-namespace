---
"browser-namespace": major
---

The package is now ESM only. Bundlers need no changes. These need some:

- **Jest**: set `transformIgnorePatterns` to `["/node_modules/(?!(.pnpm|browser-namespace)/)"]`, so that Babel transforms the package. The Babel config has to be a `babel.config.js`.
- **`require()` in Node.js**: use Node.js 20.19+ or 22.12+, or switch to `import()`.
- **TypeScript files that compile to CommonJS**: with `"module": "nodenext"`, you need TypeScript 5.8 or later.
