export type CanvasNodeType = "text" | "file" | "brief";

export type CanvasNode = {
  id: string;
  type: CanvasNodeType;
  x: number;
  y: number;
  title: string;
  body?: string;
  filePath?: string;
  fileType?: string;
  createdAt: number;
  updatedAt: number;
};

export type CanvasEdge = {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  sourceAnchor?: CanvasAnchor;
  targetAnchor?: CanvasAnchor;
  label?: string;
  createdAt: number;
};

export type CanvasAnchor = "top" | "right" | "bottom" | "left";

export type CanvasState = {
  version: 1;
  type: "pwo.canvas";
  title: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  updatedAt: number;
};
