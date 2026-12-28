---
"browser-namespace": major
---

Update the Chrome types, from December 2023 to `@types/chrome` 0.3.10. This adds `userScripts`, `readingList`, `runtime.getContexts` and many others. It also removes what `@types/chrome` has removed since then: the `browser`, `networking.config`, `scriptBadge`, `serial`, `socket` and `webstore` namespaces, and some functions and types. If you get type errors after updating, check whether the API still exists in Chrome.

If you don't use `skipLibCheck`, you now need TypeScript 5.5 or later.
