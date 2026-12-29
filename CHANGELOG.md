# browser-namespace

## 2.0.0

### Major Changes

- Update the Chrome types, from December 2023 to `@types/chrome` 0.3.10. This adds `userScripts`, `readingList`, `runtime.getContexts` and many others. It also removes what `@types/chrome` has removed since then: the `browser`, `networking.config`, `scriptBadge`, `serial`, `socket` and `webstore` namespaces, and some functions and types. If you get type errors after updating, check whether the API still exists in Chrome.
  
  If you don't use `skipLibCheck`, you now need TypeScript 5.5 or later.
- The package is now ESM only. Bundlers need no changes. These need some:
  
  - **Jest**: set `transformIgnorePatterns` to `["/node_modules/(?!(.pnpm|browser-namespace)/)"]`, so that Babel transforms the package. The Babel config has to be a `babel.config.js`.
  - **`require()` in Node.js**: use Node.js 20.19+ or 22.12+, or switch to `import()`.
  - **TypeScript files that compile to CommonJS**: with `"module": "nodenext"`, you need TypeScript 5.8 or later.
- The types no longer add globals to your project. Before, importing this package made `document` and other DOM types available everywhere, and caused "Duplicate identifier" errors next to `@types/chrome`.
  
  If your code uses the DOM and stops type checking, add `"dom"` to `lib` in your `tsconfig.json`.

### Patch Changes

- Fix `browser` being a page element in content scripts. In Chrome 147 and older, this happened on any page that had an element with `id="browser"` or an `<iframe name="browser">`.

## 1.4.0

### Minor Changes

- 3b36d5b: Publish CJS version.

## 1.3.0

### Minor Changes

- 66af319: Improved exported types, including namespaces.

## 1.2.0

### Minor Changes

- a18cf8e: Fix: use globalThis instead of window.

## 1.1.0

### Minor Changes

- 36f7c17: Fix: chrome types.

## 1.0.0

### Major Changes

- 526ad0d: Initial release
