import { useMemo, useState, type DragEvent } from "react";
import {
  CATALOG,
  CATEGORIES,
  PROVIDER_LABELS,
  type Provider,
  type ServiceDef,
} from "./catalog";
import ServiceIcon from "./ServiceIcon";

/** dataTransfer key used when dragging a service onto the canvas. */
export const DRAG_TYPE = "application/foundry-service";

const PROVIDER_FILTERS: (Provider | "all")[] = ["all", "generic", "oss", "saas", "aws", "gcp", "azure"];

const SERVICES = Object.values(CATALOG);

function matches(service: ServiceDef, words: string[]): boolean {
  const haystack = [
    service.label,
    service.category,
    service.provider,
    PROVIDER_LABELS[service.provider],
    service.tags ?? "",
  ]
    .join(" ")
    .toLowerCase();
  return words.every((w) => haystack.includes(w));
}

type Props = {
  /** Called when a service is clicked; the canvas places it in the middle of the view. */
  onAdd: (serviceId: string) => void;
};

export default function Sidebar({ onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState<Provider | "all">("all");

  const groups = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = SERVICES.filter(
      (s) => (provider === "all" || s.provider === provider) && matches(s, words),
    );
    return CATEGORIES.map((category) => ({
      ...category,
      services: visible.filter((s) => s.category === category.id),
    })).filter((g) => g.services.length > 0);
  }, [query, provider]);

  // While searching or filtering, open every group so matches aren't hidden
  const forceOpen = query.trim() !== "" || provider !== "all";

  function onDragStart(event: DragEvent, service: ServiceDef) {
    event.dataTransfer.setData(DRAG_TYPE, service.id);
    event.dataTransfer.effectAllowed = "move";
  }

  return (
    <aside className="bp-sidebar">
      <div className="bp-sidebar__header">
        <h2>Tech stack</h2>
        <p>Click to add, or drag onto the canvas</p>
        <input
          className="bp-sidebar__search"
          type="search"
          placeholder="Search, e.g. postgres, queue, auth…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="bp-sidebar__filters">
          {PROVIDER_FILTERS.map((p) => (
            <button
              key={p}
              type="button"
              className={`bp-sidebar__chip${provider === p ? " active" : ""}`}
              onClick={() => setProvider(p)}
            >
              {p === "all" ? "All" : PROVIDER_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="bp-sidebar__list">
        {groups.map(({ id, label, services }) => (
          <details
            key={id}
            className="bp-sidebar__group"
            open={forceOpen || undefined}
          >
            <summary className="bp-sidebar__category">
              {label}
              <span className="bp-sidebar__count">{services.length}</span>
            </summary>
            {services.map((service) => (
              <button
                key={service.id}
                type="button"
                className="bp-sidebar__item"
                draggable
                onDragStart={(e) => onDragStart(e, service)}
                onClick={() => onAdd(service.id)}
                title={`${service.label} · ${PROVIDER_LABELS[service.provider]}`}
              >
                <ServiceIcon def={service} size={26} />
                <span className="bp-sidebar__label">{service.label}</span>
                {(service.provider === "aws" ||
                  service.provider === "gcp" ||
                  service.provider === "azure") && (
                  <span className="bp-sidebar__provider">{service.provider.toUpperCase()}</span>
                )}
              </button>
            ))}
          </details>
        ))}
        {groups.length === 0 && <p className="bp-sidebar__empty">Nothing matches.</p>}
      </div>
    </aside>
  );
}
