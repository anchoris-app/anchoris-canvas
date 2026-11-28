#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { parseCanvasDoc } from "./src/fileFormat.ts";
import { exportCanvasToMarkdown } from "./src/exportCanvasMarkdown.ts";

const args = process.argv.slice(2);
if (args.length === 1 && ["-h", "--help"].includes(args[0])) {
  console.log("Usage: node cli.mjs <file.canvas>  (writes Markdown to stdout)");
} else if (args.length !== 1) {
  console.error("Usage: node cli.mjs <file.canvas>");
  process.exitCode = 2;
} else {
  try {
    const path = args[0];
    const raw = await readFile(path, "utf8");
    const parsed = parseCanvasDoc(raw);
    if (!parsed.ok) throw new Error(parsed.error);
    const { title, nodes, edges } = parsed.doc;
    process.stdout.write(exportCanvasToMarkdown({ canvasPath: path, canvasTitle: title, nodes, edges }));
  } catch (error) {
    console.error("Canvas export failed:", error.message);
    process.exitCode = 1;
  }
}
