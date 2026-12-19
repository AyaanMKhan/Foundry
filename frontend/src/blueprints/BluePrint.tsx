import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  addEdge,
  useReactFlow,
  type Edge,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  type XYPosition,
} from "@xyflow/react";
import { useState, useCallback, useRef, type DragEvent } from "react";
import ServiceNode, { type ServiceNodeType } from "./ServiceNode";
import Sidebar, { DRAG_TYPE } from "./Sidebar";
import { CATALOG } from "./catalog";
import "./BluePrint.css";

// Defined outside the component so React Flow doesn't re-mount nodes on every render
const nodeTypes = { service: ServiceNode };

// Roughly half a service node's size, so a new node is centred on the drop point
const NODE_HALF = { x: 85, y: 26 };

const initialNodes: ServiceNodeType[] = [
  {
    id: "n1",
    position: { x: 0, y: 0 },
    data: { serviceId: "aws.apigw" },
    type: "service",
  },
  {
    id: "n2",
    position: { x: 280, y: 0 },
    data: { serviceId: "aws.lambda", name: "orders-handler" },
    type: "service",
  },
];

const initialEdges: Edge[] = [
  {
    id: "n1-n2",
    source: "n1",
    target: "n2",
  },
];

function Canvas() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onNodesChange: OnNodesChange<ServiceNodeType> = useCallback(
    (changes) => setNodes((nodesSnapshot) => changes.applyTo(nodesSnapshot)),
    [],
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((edgesSnapshot) => changes.applyTo(edgesSnapshot)),
    [],
  );
  const onConnect: OnConnect = useCallback(
    (params) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    [],
  );

  /** Adds a service node centred on a screen position (defaults to the middle of the canvas). */
  const addNode = useCallback(
    (serviceId: string, screenPos?: XYPosition) => {
      if (!CATALOG[serviceId]) return;

      let point = screenPos;
      if (!point) {
        const rect = wrapperRef.current?.getBoundingClientRect();
        if (!rect) return;
        point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      const flowPos = screenToFlowPosition(point);

      const node: ServiceNodeType = {
        id: crypto.randomUUID(),
        type: "service",
        position: { x: flowPos.x - NODE_HALF.x, y: flowPos.y - NODE_HALF.y },
        data: { serviceId },
      };
      setNodes((ns) => [...ns, node]);
    },
    [screenToFlowPosition],
  );

  const onDragOver = useCallback((event: DragEvent) => {
    if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      const serviceId = event.dataTransfer.getData(DRAG_TYPE);
      if (!serviceId) return;
      event.preventDefault();
      addNode(serviceId, { x: event.clientX, y: event.clientY });
    },
    [addNode],
  );

  return (
    <div className="bp-layout">
      <Sidebar onAdd={addNode} />
      <div className="bp-canvas" ref={wrapperRef}>
        <ReactFlow
          nodeTypes={nodeTypes}
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          fitView
        >
          <MiniMap nodeColor={"red"} nodeStrokeWidth={3} zoomable pannable />
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}

// useReactFlow() needs a provider above it, so the canvas is wrapped here
export default function BluePrint() {
  return (
    <ReactFlowProvider>
      <Canvas />
    </ReactFlowProvider>
  );
}
