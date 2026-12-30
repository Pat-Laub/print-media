# Developing print-media

Notes for working on the extension itself. To use it, start with the [README](README.md).

## How the swap happens

The Lua filter emits both the live element and the still, wrapped in
`.print-media`, and CSS shows one or the other: reveal.js puts `.print-pdf` on
`<html>` for both `?print-pdf` and `?view=print`.

Images are the exception. Their pair is built in the browser instead, after
Quarto has finalized figures, captions, `r-stretch` and video markup, so the
original QMD semantics survive: the filter only marks the image
`.print-media-source` and `print-media.js` does the wrapping.

`print-media.js` resolves `window.printMediaReady` and adds
`print-media-ready` to `<html>` once every still has loaded or failed. An
export script waits on that promise before printing, and the Playwright tests
use it as their ready signal.

The extension registers itself `at: post-render`, so it sees the iframes and
video markup Quarto's own shortcodes expand to rather than the unexpanded
shortcodes. A `{{< video >}}` pointing at YouTube is invisible to the filter
otherwise.

## Layout

```
_extensions/Pat-Laub/print-media/
    _extension.yml      the filter, registered post-render
    print-media.lua     the replacement routes, run over the rendered document
    print-media.js      the DOM swap for images, and YouTube thumbnail fallback
    print-media.css     what the print view shows and what it hides
index.qmd               the fixture deck, one slide per replacement route
sidecar.qmd             the same images with no print attributes in the qmd
tests/                  Playwright, across chromium, firefox and webkit
```

## Testing

```sh
npm install
npx playwright install chromium firefox webkit
npm run render
npm test
```

## Releasing

Raise the version in `_extension.yml` and commit it, then run `release-extension`,
which tags the extension's folder on its own as `vX.Y.Z`. Projects pick the release up
with `update-extensions`, and add it the first time with

```sh
git subtree add --prefix=_extensions/Pat-Laub/print-media <repo> <tag> --squash
```
