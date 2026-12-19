import type { Edge } from "@xyflow/react";
import type { BlueprintJSON } from "../api";
import type { ServiceNodeType } from "./ServiceNode";

/**
 * The saved form of the canvas, as a JSON string. Only the design is kept:
 * React Flow's editor state (selected, dragging, measured, ...) is left out,
 * so selecting a node doesn't count as a change worth saving.
 */
export function serializeBlueprint(nodes: ServiceNodeType[], edges: Edge[]): string {
  const blueprint: BlueprintJSON = {
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type ?? "service",
      position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
      data: n.data.name
        ? { serviceId: n.data.serviceId, name: n.data.name }
        : { serviceId: n.data.serviceId },
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null,
    })),
  };
  return JSON.stringify(blueprint);
}

/** Turns a saved blueprint back into React Flow nodes and edges. */
export function deserializeBlueprint(blueprint: BlueprintJSON | null): {
  nodes: ServiceNodeType[];
  edges: Edge[];
} {
  return {
    nodes: (blueprint?.nodes ?? []).map((n) => ({
      id: n.id,
      type: "service",
      position: n.position,
      data: {
        serviceId: n.data.serviceId,
        ...(n.data.name ? { name: n.data.name } : {}),
      },
    })),
    edges: (blueprint?.edges ?? []).map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null,
      type: EDGE_TYPE,
    })),
  };
}

/** Right-angled connectors, like a technical drawing. Display only, not saved. */
export const EDGE_TYPE = "smoothstep";
