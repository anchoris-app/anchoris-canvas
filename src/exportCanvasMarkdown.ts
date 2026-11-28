import type { CanvasEdge, CanvasNode } from "./types.ts";

type ExportCanvasToMarkdownInput = {
  canvasPath: string;
  canvasTitle?: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  exportedAt?: Date;
};

function getCanvasName(canvasPath: string, canvasTitle?: string): string {
  const trimmedTitle = (canvasTitle || "").trim();
  if (trimmedTitle) return trimmedTitle;
  const name = canvasPath.trim().split(/[/\\]/).pop() || "Untitled Canvas";
  return name.replace(/\.canvas$/i, "") || "Untitled Canvas";
}

function getBasename(pathValue: string): string {
  const normalized = pathValue.trim().replace(/\\/g, "/");
  const name = normalized.split("/").pop();
  return (name || normalized || "Unknown file").trim();
}

// Keep project-relative references distinct while omitting private absolute directory names.
function portableFileName(filePath: string): string {
  const path = filePath.trim().replace(/\\\\/g, "/");
  return /^(?:\/|[A-Za-z]:\/|~\/)/.test(path) ? getBasename(path) : path;
}

function formatExportedAt(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    const y = String(date.getFullYear());
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${d} ${hh}:${mm}`;
  }
}

function prettifyFileType(fileType: string | undefined, fallback: string): string {
  const raw = (fileType || fallback || "").trim().toLowerCase();
  if (!raw) return "Unknown";
  if (raw === "md" || raw === "markdown") return "Markdown";
  if (raw === "txt" || raw === "text") return "Text";
  if (raw === "canvas") return "Canvas";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function isMeaningfulTextValue(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return trimmed.toLowerCase() !== "type your card...";
}

function toConnectionTitle(
  node: CanvasNode | undefined,
  fallbackIndex: number | undefined,
): string {
  if (!node) return "Unknown card";
  const title = (node.title || "").trim();
  if (title) return title;
  const filePath = (node.filePath || "").trim();
  if (filePath) return getBasename(filePath);
  if (typeof fallbackIndex === "number" && fallbackIndex >= 0) {
    return `Card ${fallbackIndex + 1}`;
  }
  return "Unknown card";
}

function pushSection(lines: string[], title: string, bodyLines: string[]) {
  lines.push(`## ${title}`, "");
  if (bodyLines.length === 0) {
    lines.push("None", "");
    return;
  }
  lines.push(...bodyLines, "");
}

export function exportCanvasToMarkdown(input: ExportCanvasToMarkdownInput): string {
  const exportedAt = input.exportedAt ?? new Date();
  const canvasName = getCanvasName(input.canvasPath, input.canvasTitle);
  const canvasFileName = getBasename(input.canvasPath);
  const nodesById = new Map<string, CanvasNode>();
  const nodeIndexById = new Map<string, number>();
  for (const node of input.nodes) {
    nodesById.set(node.id, node);
    nodeIndexById.set(node.id, nodeIndexById.size);
  }

  const textCards = input.nodes.filter((node) => node.type === "text");
  const linkedFiles = input.nodes.filter((node) => node.type === "file");
  const briefs = input.nodes.filter((node) => node.type === "brief");

  const lines: string[] = [];
  lines.push(`# ${canvasName} Summary`, "");
  lines.push(`Source Canvas: ${canvasFileName}`);
  lines.push(`Exported: ${formatExportedAt(exportedAt)}`, "");

  const textCardLines: string[] = [];
  let bodyOnlyIndex = 0;
  for (const node of textCards) {
    const hasTitle = isMeaningfulTextValue(node.title);
    const hasBody = isMeaningfulTextValue(node.body);
    if (!hasTitle && !hasBody) continue;

    const title = (node.title || "").trim();
    const body = (node.body || "").trim();
    if (hasTitle && hasBody) {
      textCardLines.push(`### ${title}`, "", body, "");
      continue;
    }
    if (!hasTitle && hasBody) {
      bodyOnlyIndex += 1;
      textCardLines.push(`### Card ${bodyOnlyIndex}`, "", body, "");
      continue;
    }
    if (hasTitle) {
      textCardLines.push(`- ${title}`);
    }
  }
  if (textCardLines.length > 0 && textCardLines[textCardLines.length - 1] === "") {
    textCardLines.pop();
  }
  pushSection(lines, "Text Cards", textCardLines);

  const linkedFileLines: string[] = [];
  for (const node of linkedFiles) {
    const title = (node.title || "").trim() || (node.filePath ? getBasename(node.filePath) : "Untitled file");
    const fileType = prettifyFileType(node.fileType, node.type);
    linkedFileLines.push(
      `- ${title}`,
      `  - Type: ${fileType}`,
    );
    if (node.filePath && node.filePath.trim()) {
      linkedFileLines.push(`  - File: ${portableFileName(node.filePath)}`);
    }
  }
  pushSection(lines, "Linked Files", linkedFileLines);

  const briefLines: string[] = [];
  for (const node of briefs) {
    const title = (node.title || "").trim() || (node.filePath ? getBasename(node.filePath) : "Untitled brief");
    briefLines.push(`- ${title}`);
    if (node.filePath && node.filePath.trim()) {
      briefLines.push(`  - File: ${portableFileName(node.filePath)}`);
    }
  }
  pushSection(lines, "Project Briefs", briefLines);

  const connectionLines: string[] = [];
  for (const edge of input.edges) {
    const sourceNode = nodesById.get(edge.fromNodeId);
    const targetNode = nodesById.get(edge.toNodeId);
    const source = toConnectionTitle(sourceNode, nodeIndexById.get(edge.fromNodeId));
    const target = toConnectionTitle(targetNode, nodeIndexById.get(edge.toNodeId));
    const label = edge.label?.trim();
    connectionLines.push(`- ${source} → ${target}${label ? ` (${label})` : ""}`);
  }
  pushSection(lines, "Connections", connectionLines);

  if (lines[lines.length - 1] === "") {
    lines.pop();
  }
  return `${lines.join("\n")}\n`;
}
