import { useState, useCallback } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  type Edge,
  type OnNodesChange,
} from "@xyflow/react";
import ServiceNode, { type ServiceNodeType } from "../blueprints/ServiceNode";

const nodeTypes = { service: ServiceNode };

const node = (id: string, x: number, y: number, serviceId: string, name?: string): ServiceNodeType => ({
  id,
  type: "service",
  position: { x, y },
  data: name ? { serviceId, name } : { serviceId },
});

// A small but real system: an online store's checkout path, flowing left to right
const NODES: ServiceNodeType[] = [
  node("web", 0, 110, "nextjs", "Storefront"),
  node("api", 280, 110, "fastapi", "checkout-api"),
  node("db", 580, 0, "postgresql", "orders-db"),
  node("cache", 580, 110, "redis", "cart-cache"),
  node("queue", 580, 220, "aws.sqs", "order-events"),
  node("worker", 880, 220, "worker", "receipt-worker"),
  node("mail", 1170, 220, "resend"),
];

const edge = (source: string, target: string): Edge => ({
  id: `${source}-${target}`,
  source,
  target,
  type: "smoothstep",
});

const EDGES: Edge[] = [
  edge("web", "api"),
  edge("api", "db"),
  edge("api", "cache"),
  edge("api", "queue"),
  edge("queue", "worker"),
  edge("worker", "mail"),
];

/** The landing page's live diagram: real Foundry nodes you can drag, nothing else. */
export default function HeroDiagram() {
  const [nodes, setNodes] = useState(NODES);
  const onNodesChange: OnNodesChange<ServiceNodeType> = useCallback(
    (changes) => setNodes((ns) => changes.applyTo(ns)),
    [],
  );

  return (
    <ReactFlowProvider>
      <ReactFlow
        nodeTypes={nodeTypes}
        nodes={nodes}
        edges={EDGES}
        onNodesChange={onNodesChange}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        fitView
        minZoom={0.2}
        // Extra room at the bottom keeps the title block clear of the nodes
        fitViewOptions={{ padding: { top: "28px", left: "28px", right: "28px", bottom: "110px" } }}
        proOptions={{ hideAttribution: true }}
        aria-label="Example system diagram: storefront, checkout API, database, cache, queue, worker and email service"
      >
        <Background id="minor" variant={BackgroundVariant.Lines} gap={20} color="#e3eaef" />
        <Background id="major" variant={BackgroundVariant.Lines} gap={100} color="#c5d4de" />
      </ReactFlow>
    </ReactFlowProvider>
  );
}
