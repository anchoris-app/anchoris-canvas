# Anchoris Canvas

Open a saved Anchoris canvas as Markdown, on any computer with Node.js 24 or later. The command reads one local canvas and writes a summary with its notes, file references, project briefs and labeled connections. You can use it without the Anchoris Mac app, an account or a package installation.

## Why I’m sharing the canvas format

A folder can tell me where I put a field note. What I often need when I return to a project is the decision that note informed. On an Anchoris canvas, I can draw that connection myself and give it a name that will still make sense a week later.

I believe those connections belong to the person who made them, just as the files do. That’s why I’m publishing the format, reader, and exporter. You can open the example in a text editor, see how its connections are stored, and carry them into another tool.

[Explore the Anchoris workspace](https://anchoris.app/product?utm_source=github&utm_medium=referral&utm_campaign=canvas&utm_content=readme_product) · [Read the founder’s note](https://anchoris.app/about?utm_source=github&utm_medium=referral&utm_campaign=canvas&utm_content=readme_founder) · [Get the Mac app](https://anchoris.app/download?utm_source=github&utm_medium=referral&utm_campaign=canvas&utm_content=readme_download) · [Anchoris on GitHub](https://github.com/anchoris-app)

## Try the example

From the repository root:

```sh
node cli.mjs examples/research.canvas
```

The sample connects a question about notebook paper to `research/field-notes.md`. Look for **Which paper dries faster? → Field notes (tested in)** in the output. To save a real export, choose a fresh Markdown filename:

```sh
node cli.mjs "My project.canvas" > "My project summary.md"
```

The command reads only the canvas file. Linked documents are listed by reference. Relative paths keep their directory names. For absolute paths the output shows only the filename. Markdown is a reading copy of the canvas. Keep the original JSON if you also want the layout and identifiers.

## Canvas v1 file format

Anchoris saves JSON with `"version": 1` and the historical on-disk identifier `"type": "pwo.canvas"`. The [complete example](examples/research.canvas) and [TypeScript types](src/types.ts) show the structure.

| Field | Meaning |
| --- | --- |
| `title`, `updatedAt` | Canvas title and last update time in Unix milliseconds. |
| `nodes` | Cards with a string ID, type, x/y coordinates, title, and numeric creation and update times. Text cards can include a body. File and brief cards can reference a path. |
| `edges` | Directed connections with a string ID and endpoints `fromNodeId` and `toNodeId`. A label and source or target anchors are optional. |

The reader accepts historical `ask_note` cards as file references and `from`/`to` endpoint names. It follows the desktop reader’s handling of incomplete records, skipping unreadable cards or connections. Unknown format versions are rejected. A summary includes card content and connections, omitting coordinates and anchor positions.

## Help improve portability

Try a small canvas in two tools or write a reader in another language. If something disappears in translation, [open an issue](https://github.com/anchoris-app/anchoris-canvas/issues/new) with a synthetic example and the output you expected. `npm test` runs the reader, exporter and command-line tests. [Contribution terms](CONTRIBUTING.md).

## License

The code is source-available under [PolyForm Noncommercial 1.0.0](LICENSE.md). For commercial reuse of the code outside its permitted purposes, obtain separate written permission at [sayhi@anchoris.app](mailto:sayhi@anchoris.app). You retain ownership of your own canvas content.
