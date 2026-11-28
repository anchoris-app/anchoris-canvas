import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { parseCanvasDoc, serializeCanvasDoc } from "../src/fileFormat.ts";
import { exportCanvasToMarkdown } from "../src/exportCanvasMarkdown.ts";

const sample = new URL("../examples/research.canvas", import.meta.url);
const input = readFileSync(sample, "utf8");
const cli = fileURLToPath(new URL("../cli.mjs", import.meta.url));

test("the standalone command includes notes, both reference types, and labeled connections", () => {
  const output = execFileSync(process.execPath, [cli, fileURLToPath(sample)], { encoding: "utf8" });
  for (const part of ["# Field notebook Summary", "Compare the two sheets", "research/field-notes.md", "briefs/paper.md", "Which paper dries faster? → Field notes (tested in)"]) {
    assert.ok(output.includes(part), part);
  }
});

test("historical files, incomplete records and absolute paths", () => {
  const canvas = JSON.parse(input);
  canvas.nodes[1].type = "ask_note";
  canvas.nodes[1].filePath = "/private-folder/notes.md";
  canvas.nodes.push({ id: "incomplete" });
  canvas.edges = [{ id: "old", from: "question", to: "results" }];
  const parsed = parseCanvasDoc(JSON.stringify(canvas));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.doc.nodes.length, 3);
  assert.equal(parsed.doc.nodes[1].type, "file");
  assert.equal(parsed.doc.edges[0].toNodeId, "results");
  assert.deepEqual(parseCanvasDoc(serializeCanvasDoc(parsed.doc)).doc, parsed.doc);
  const result = exportCanvasToMarkdown({ ...parsed.doc, canvasPath: "test.canvas", exportedAt: new Date(0) });
  assert.ok(result.includes("File: notes.md"));
  assert.ok(!result.includes("private-folder"));
});

test("empty, invalid and unsupported documents", () => {
  assert.equal(parseCanvasDoc('{"version":1,"type":"pwo.canvas","nodes":[]}').ok, true);
  for (const raw of ["{", "null", '{"version":2,"type":"pwo.canvas","nodes":[]}', '{"version":1,"type":"pwo.canvas"}']) {
    assert.equal(parseCanvasDoc(raw).ok, false);
  }
});

test("command reports unreadable input on stderr and exits unsuccessfully", () => {
  const run = spawnSync(process.execPath, [cli, fileURLToPath(new URL("missing.canvas", sample))], {encoding:"utf8"});
  assert.equal(run.status, 1);
  assert.equal(run.stdout, "");
  assert.match(run.stderr, /Canvas export failed/);
});
