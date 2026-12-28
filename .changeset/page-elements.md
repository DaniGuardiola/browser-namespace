---
"browser-namespace": patch
---

Fix `browser` being a page element in content scripts. In Chrome 147 and older, this happened on any page that had an element with `id="browser"` or an `<iframe name="browser">`.

If your tests mock both `browser` and `chrome`, add a `runtime.id` to the `browser` mock. Without one, `browser` is now the `chrome` mock.
