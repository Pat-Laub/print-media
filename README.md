# print-media

A Quarto **filter extension** that swaps a still image in for animated or
interactive reveal.js content when the deck is opened with `?print-pdf` or
`?view=print`, so the exported PDF shows something other than a blank frame.

Quarto's bundled Lua runtime plus browser JavaScript and CSS is all it uses: no
Python, ffmpeg, Node.js, media decoder, or build-time network request.

## Using it

```yaml
filters:
  - print-media
```

The extension registers itself `at: post-render`, so it sees the iframes and
video markup Quarto's own shortcodes expand to rather than the unexpanded
shortcodes. A `{{< video >}}` pointing at YouTube is invisible to the filter
otherwise.

## Images, GIFs, and image-style videos

Add `print-src` to the existing image:

```markdown
![](animation.gif){print-src="images/animation-print.png"}
```

The original remains visible in the live deck. The supplied image appears in
print mode and retains the original element's size, position, and classes.

For zero-QMD-change replacements, place a sidecar beside the original:

```text
images/animation.gif
images/animation.print.png
```

Supported sidecars, in priority order, are `.print.png`, `.print.jpg`,
`.print.jpeg`, `.print.webp`, and `.print.svg`. Explicit `print-src` wins. Use
`print-replace="false"` to ignore a sidecar for one element.

## Arbitrary block content

Wrap a video shortcode, iframe, Plotly output, or custom component:

```markdown
::: {print-src="images/demo-print.png" print-alt="Static view of the demo"}
{{< video images/demo.mp4 >}}
:::
```

The wrapper's complete contents are replaced in print mode. The same attribute
also works on an inline span.

YouTube iframes are handled automatically with YouTube's remote thumbnail and
remain linked to the original video, at the `start=` time if the embed has one.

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
