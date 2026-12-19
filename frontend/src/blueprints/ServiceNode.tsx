import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { CATALOG, CATEGORY_COLORS, describe } from "./catalog";
import ServiceIcon from "./ServiceIcon";

export type ServiceNodeData = {
  /** Key into CATALOG, e.g. "aws.lambda". */
  serviceId: string;
  /** Optional user-given name, e.g. "orders-handler". */
  name?: string;
};

export type ServiceNodeType = Node<ServiceNodeData, "service">;

export default function ServiceNode({ data, selected }: NodeProps<ServiceNodeType>) {
  const def = CATALOG[data.serviceId];

  if (!def) {
    return (
      <div className="service-node service-node--unknown">
        <Handle type="target" position={Position.Left} />
        Unknown service: {data.serviceId}
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  const color = CATEGORY_COLORS[def.category];

  return (
    <div
      className={`service-node${selected ? " selected" : ""}`}
      style={{ borderLeftColor: color }}
    >
      <Handle type="target" position={Position.Left} />
      <ServiceIcon def={def} size={34} />
      <div className="service-node__text">
        <div className="service-node__name">{data.name ?? def.label}</div>
        <div className="service-node__kind">
          {describe(def)}
        </div>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
