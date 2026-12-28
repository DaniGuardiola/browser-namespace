---
"browser-namespace": major
---

The types no longer add globals to your project. Before, importing this package made `document` and other DOM types available everywhere, and caused "Duplicate identifier" errors next to `@types/chrome`.

If your code uses the DOM and stops type checking, add `"dom"` to `lib` in your `tsconfig.json`.
