---
"browser-namespace": patch
---

Fix `browser` being a page element in content scripts. In Chrome 147 and older, this happened on any page that had an element with `id="browser"` or an `<iframe name="browser">`.
