import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  addEdge,
  useReactFlow,
  type Edge,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  type XYPosition,
} from "@xyflow/react";
import { useState, useCallback, useEffect, useMemo, useRef, type DragEvent } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ApiError, fetchProject, type Project } from "../api";
import ServiceNode, { type ServiceNodeType } from "./ServiceNode";
import Sidebar, { DRAG_TYPE } from "./Sidebar";
import { CATALOG } from "./catalog";
import { deserializeBlueprint, serializeBlueprint } from "./persistence";
import { useAutosave, type SaveStatus } from "./useAutosave";
import "./BluePrint.css";

// Defined outside the component so React Flow doesn't re-mount nodes on every render
const nodeTypes = { service: ServiceNode };

// Roughly half a service node's size, so a new node is centred on the drop point
const NODE_HALF = { x: 85, y: 26 };

const STATUS_TEXT: Record<SaveStatus, string> = {
  saved: "Saved",
  unsaved: "Unsaved changes",
  saving: "Saving…",
  error: "Couldn't save · Retry",
  "signed-out": "Signed out · log in to save",
};

function Canvas({ project }: { project: Project }) {
  const initial = useMemo(() => deserializeBlueprint(project.blueprint), [project]);
  const [nodes, setNodes] = useState<ServiceNodeType[]>(initial.nodes);
  const [edges, setEdges] = useState<Edge[]>(initial.edges);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const json = useMemo(() => serializeBlueprint(nodes, edges), [nodes, edges]);
  const initialJson = useMemo(() => serializeBlueprint(initial.nodes, initial.edges), [initial]);
  const { status, retry } = useAutosave(project.id, json, initialJson);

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
          fitViewOptions={{ maxZoom: 1 }}
        >
          <Panel position="top-left" className="bp-topbar">
            <Link to="/projects" className="bp-topbar__back">
              ← Projects
            </Link>
            <span className="bp-topbar__title">{project.title}</span>
            {status === "error" ? (
              <button type="button" className="bp-status bp-status--error" onClick={retry}>
                {STATUS_TEXT[status]}
              </button>
            ) : (
              <span className={`bp-status bp-status--${status}`} role="status">
                {STATUS_TEXT[status]}
              </span>
            )}
          </Panel>
          <MiniMap nodeColor={"red"} nodeStrokeWidth={3} zoomable pannable />
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}

type LoadResult =
  | { kind: "ready"; project: Project }
  | { kind: "error"; message: string }
  | { kind: "signed-out" };

type LoadState = LoadResult | { kind: "loading" };

export default function BluePrint() {
  const { projectId = "" } = useParams();
  // The result is tagged with the project it belongs to; anything else counts as still loading
  const [loaded, setLoaded] = useState<{ projectId: string; result: LoadResult } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const finish = (result: LoadResult) => setLoaded({ projectId, result });
    fetchProject(projectId, controller.signal)
      .then((project) => finish({ kind: "ready", project }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) finish({ kind: "signed-out" });
        else if (err instanceof ApiError && (err.status === 404 || err.status === 422))
          finish({ kind: "error", message: "This project doesn't exist, or it isn't yours." });
        else finish({ kind: "error", message: "Couldn't load this project. Is the server running?" });
      });
    return () => controller.abort();
  }, [projectId]);

  const state: LoadState =
    loaded?.projectId === projectId ? loaded.result : { kind: "loading" };

  if (state.kind === "signed-out") return <Navigate to="/login" replace />;

  if (state.kind !== "ready") {
    return (
      <div className="bp-message">
        {state.kind === "loading" ? (
          <p>Loading blueprint…</p>
        ) : (
          <>
            <p>{state.message}</p>
            <Link to="/projects">← Back to projects</Link>
          </>
        )}
      </div>
    );
  }

  // key: switching projects starts a fresh canvas instead of reusing the old one's state
  return (
    <ReactFlowProvider key={state.project.id}>
      <Canvas project={state.project} />
    </ReactFlowProvider>
  );
}
