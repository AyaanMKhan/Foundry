import { CATEGORY_COLORS, type ServiceDef } from "./catalog";
import { ICONS } from "./icons.generated";

type Props = {
  def: ServiceDef;
  /** Tile size in px. */
  size: number;
};

/**
 * The square tile shown on nodes and in the sidebar:
 * - brand logos on a white tile
 * - generic line icons in white on the category colour
 * - a text badge for anything without an icon
 */
export default function ServiceIcon({ def, size }: Props) {
  const color = CATEGORY_COLORS[def.category];
  const kind = def.icon ? "brand" : ICONS[def.id];
  const src = def.icon ?? `${import.meta.env.BASE_URL}icons/stack/${def.id}.svg`;
  const style = { width: size, height: size };

  if (!kind) {
    return (
      <span className="service-icon service-icon--text" style={{ ...style, background: color }}>
        {def.short}
      </span>
    );
  }

  // Padding in px: a CSS percentage would be relative to the parent's width, not the tile
  const padding = Math.round(size * (kind === "glyph" ? 0.2 : 0.15));

  return (
    <span
      className={`service-icon service-icon--${kind}`}
      style={kind === "glyph" ? { ...style, padding, background: color } : { ...style, padding }}
    >
      <img src={src} alt="" draggable={false} />
    </span>
  );
}
