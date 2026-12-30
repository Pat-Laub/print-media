# print-media

Choose what your animations and videos look like when you save your slides as a PDF.

![An animated chart on a slide, its blank first frame in a PDF, and the finished chart with print-media](images/demo.gif)

A PDF can't play a GIF or a video, so you often get an empty first frame. With this extension,
you pick a still picture to print instead. The slides themselves don't change.

## Getting started

In your project's folder, run

```sh
quarto add Pat-Laub/print-media
```

and add it to the top of your reveal.js slides:

```yaml
filters:
  - print-media
```

Then say which picture to print, in any of these ways.

### A GIF or picture

```markdown
![](animation.gif){print-src="images/animation-print.png"}
```

The still takes the size and position of the original.

### Without changing your slides

Put a picture with a matching name beside the original, and it is used automatically:

```text
images/animation.gif
images/animation.print.png
```

It can be a `.print.png`, `.print.jpg`, `.print.jpeg`, `.print.webp` or `.print.svg`, and is
picked in that order. A `print-src` comes first. To ignore the file for one picture, add
`print-replace="false"`.

### Videos, plots and anything else

Wrap it:

```markdown
::: {print-src="images/demo-print.png" print-alt="Static view of the demo"}
{{< video images/demo.mp4 >}}
:::
```

This works within a sentence too, as `[words]{print-src="..."}`.

### YouTube

There is nothing to do. The PDF shows the video's thumbnail, linked to the video.

## Making the PDF

Add `?print-pdf` to the address of your slides, and print from the browser. `?view=print` works
as well.

If a script does this for you, have it wait for `window.printMediaReady`, a promise that
resolves once the stills have loaded.

Working on print-media itself? See [DEVELOPING.md](DEVELOPING.md).
