import type { BlueprintJSON } from "../api";

// Rough node size in canvas pixels, used to draw each node as a box
const NODE_W = 170;
const NODE_H = 52;
const PAD = 40;

/**
 * A small, static plot of a blueprint: node boxes and straight connection
 * lines, scaled to fit. Used as the thumbnail on project cards.
 */
export default function BlueprintPlot({ blueprint }: { blueprint: BlueprintJSON | null }) {
    const nodes = blueprint?.nodes ?? [];
    if (nodes.length === 0) {
        return <div className="plot plot--empty">Empty sheet</div>;
    }

    const xs = nodes.map((n) => n.position.x);
    const ys = nodes.map((n) => n.position.y);
    const contentW = Math.max(...xs) + NODE_W - Math.min(...xs) + PAD * 2;
    const contentH = Math.max(...ys) + NODE_H - Math.min(...ys) + PAD * 2;
    // Keep a minimum extent so a small design isn't blown up to fill the thumbnail,
    // and centre the design inside it
    const width = Math.max(contentW, 900);
    const height = Math.max(contentH, 420);
    const minX = Math.min(...xs) - PAD - (width - contentW) / 2;
    const minY = Math.min(...ys) - PAD - (height - contentH) / 2;

    const byId = new Map(nodes.map((n) => [n.id, n]));
    // Connections leave a node's right side and enter the next node's left side
    const out = (id: string) => {
        const n = byId.get(id);
        return n ? { x: n.position.x + NODE_W, y: n.position.y + NODE_H / 2 } : null;
    };
    const into = (id: string) => {
        const n = byId.get(id);
        return n ? { x: n.position.x, y: n.position.y + NODE_H / 2 } : null;
    };

    return (
        <svg
            className="plot"
            viewBox={`${minX} ${minY} ${width} ${height}`}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
        >
            {(blueprint?.edges ?? []).map((e) => {
                const a = out(e.source);
                const b = into(e.target);
                if (!a || !b) return null;
                // Right-angled path, like the canvas: across, down/up, across
                const midX = (a.x + b.x) / 2;
                return (
                    <path
                        key={e.id}
                        d={`M${a.x} ${a.y} H${midX} V${b.y} H${b.x}`}
                        className="plot__edge"
                    />
                );
            })}
            {nodes.map((n) => (
                <rect
                    key={n.id}
                    x={n.position.x}
                    y={n.position.y}
                    width={NODE_W}
                    height={NODE_H}
                    rx={8}
                    className="plot__node"
                />
            ))}
        </svg>
    );
}
