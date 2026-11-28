import type { CanvasAnchor, CanvasEdge, CanvasNode, CanvasState } from "./types.ts";

export type CanvasParseResult =
  | { ok: true; doc: CanvasState }
  | { ok: false; error: string };

export function createEmptyCanvasDoc(title = "Untitled Canvas"): CanvasState {
  return {
    version: 1,
    type: "pwo.canvas",
    title,
    nodes: [],
    edges: [],
    updatedAt: Date.now(),
  };
}

function toCanvasNode(input: unknown): CanvasNode | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Partial<CanvasNode>;
  if (typeof row.id !== "string") return null;
  const type =
    row.type === "text" || row.type === "file" || row.type === "brief"
      ? row.type
      : row.type === "ask_note"
        ? "file"
        : "text";
  if (typeof row.x !== "number" || typeof row.y !== "number") return null;
  if (typeof row.title !== "string") return null;
  if (typeof row.createdAt !== "number" || typeof row.updatedAt !== "number") return null;
  return {
    id: row.id,
    type,
    x: row.x,
    y: row.y,
    title: row.title,
    body: typeof row.body === "string" ? row.body : "",
    filePath: typeof row.filePath === "string" ? row.filePath : undefined,
    fileType: typeof row.fileType === "string" ? row.fileType : undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function parseCanvasDoc(raw: string): CanvasParseResult {
  try {
    const parsed = JSON.parse(raw) as Partial<CanvasState>;
    if (parsed.version !== 1 || parsed.type !== "pwo.canvas") {
      return { ok: false, error: "Invalid canvas document header." };
    }
    if (!Array.isArray(parsed.nodes)) {
      return { ok: false, error: "Invalid canvas nodes data." };
    }
    const nodes = parsed.nodes.map(toCanvasNode).filter((x): x is CanvasNode => !!x);
    const edges = Array.isArray(parsed.edges)
      ? parsed.edges
          .map((e): CanvasEdge | null => {
            if (!e || typeof e !== "object") return null;
            const row = e as {
              id?: unknown;
              fromNodeId?: unknown;
              toNodeId?: unknown;
              from?: unknown;
              to?: unknown;
              sourceAnchor?: unknown;
              targetAnchor?: unknown;
              label?: unknown;
              createdAt?: unknown;
            };
            const id = typeof row.id === "string" ? row.id : null;
            const fromNodeId =
              typeof row.fromNodeId === "string"
                ? row.fromNodeId
                : typeof row.from === "string"
                  ? row.from
                  : null;
            const toNodeId =
              typeof row.toNodeId === "string"
                ? row.toNodeId
                : typeof row.to === "string"
                  ? row.to
                  : null;
            if (!id || !fromNodeId || !toNodeId) return null;
            const sourceAnchor: CanvasAnchor | undefined =
              row.sourceAnchor === "top" || row.sourceAnchor === "right" || row.sourceAnchor === "bottom" || row.sourceAnchor === "left"
                ? row.sourceAnchor
                : undefined;
            const targetAnchor: CanvasAnchor | undefined =
              row.targetAnchor === "top" || row.targetAnchor === "right" || row.targetAnchor === "bottom" || row.targetAnchor === "left"
                ? row.targetAnchor
                : undefined;
            return {
              id,
              fromNodeId,
              toNodeId,
              sourceAnchor,
              targetAnchor,
              label: typeof row.label === "string" ? row.label : undefined,
              createdAt: typeof row.createdAt === "number" ? row.createdAt : Date.now(),
            };
          })
          .filter((x): x is CanvasEdge => !!x)
      : [];
    return {
      ok: true,
      doc: {
        version: 1,
        type: "pwo.canvas",
        title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title : "Untitled Canvas",
        nodes,
        edges,
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
      },
    };
  } catch {
    return { ok: false, error: "Invalid JSON format." };
  }
}

export function serializeCanvasDoc(doc: CanvasState): string {
  return JSON.stringify(doc, null, 2);
}
