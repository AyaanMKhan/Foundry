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
import { EDGE_TYPE, deserializeBlueprint, serializeBlueprint } from "./persistence";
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
  error: "Not saved. Retry",
  "signed-out": "Signed out. Log in to save",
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
    (params) => setEdges((edgesSnapshot) => addEdge({ ...params, type: EDGE_TYPE }, edgesSnapshot)),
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
          attributionPosition="bottom-center"
        >
          <Panel position="top-left" className="bp-crumbs">
            <Link to="/projects">All projects</Link>
          </Panel>
          <Panel position="bottom-right" className="bp-title-block">
            <div className="title-block" aria-label="Drawing details">
              <div className="title-block__row">
                <div className="title-block__field">
                  <span className="title-block__label">Project</span>
                  <span className="title-block__value title-block__value--name">{project.title}</span>
                </div>
              </div>
              <div className="title-block__row">
                <div className="title-block__field">
                  <span className="title-block__label">Components</span>
                  <span className="title-block__value">{nodes.length}</span>
                </div>
                <div className="title-block__field">
                  <span className="title-block__label">Connections</span>
                  <span className="title-block__value">{edges.length}</span>
                </div>
                <div className="title-block__field bp-status-field">
                  <span className="title-block__label">Status</span>
                  {status === "error" ? (
                    <button type="button" className={`bp-status bp-status--${status}`} onClick={retry}>
                      {STATUS_TEXT[status]}
                    </button>
                  ) : (
                    <span className={`bp-status bp-status--${status}`} role="status">
                      {STATUS_TEXT[status]}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Panel>
          <MiniMap
            position="top-right"
            nodeColor="#c5d4de"
            nodeStrokeColor="#16213a"
            nodeStrokeWidth={2}
            nodeBorderRadius={6}
            zoomable
            pannable
          />
          {/* Engineering grid paper: fine lines every 20px, heavier every 100px */}
          <Background id="minor" variant={BackgroundVariant.Lines} gap={20} color="#e3eaef" />
          <Background id="major" variant={BackgroundVariant.Lines} gap={100} color="#c5d4de" />
          <Controls position="bottom-left" />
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
