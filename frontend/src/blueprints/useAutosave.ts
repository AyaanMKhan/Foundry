import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, saveBlueprint } from "../api";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error" | "signed-out";

/** Wait this long after the last change before saving, so a drag is one save, not dozens. */
const DEBOUNCE_MS = 1000;

/**
 * Saves `json` to the project whenever it changes, debounced.
 * Only one request is in flight at a time; edits made during a save are
 * picked up by the next one. Unsaved work is flushed when the page closes
 * or the canvas unmounts.
 */
export function useAutosave(projectId: string, json: string, initialJson: string) {
  const [savedJson, setSavedJson] = useState(initialJson);
  // What the last request is doing; "saved" vs "unsaved" is derived from the JSON below
  const [phase, setPhase] = useState<"idle" | "saving" | "error" | "signed-out">("idle");

  const latestRef = useRef(json);
  const savedRef = useRef(initialJson);
  const inFlightRef = useRef(false);

  useEffect(() => {
    latestRef.current = json;
  }, [json]);

  const save = useCallback(async () => {
    if (inFlightRef.current) return;
    const toSave = latestRef.current;
    if (toSave === savedRef.current) return;

    inFlightRef.current = true;
    setPhase("saving");
    try {
      await saveBlueprint(projectId, toSave);
      savedRef.current = toSave;
      // Re-runs the effect below, which schedules another save if edits came in meanwhile
      setSavedJson(toSave);
      setPhase("idle");
    } catch (err) {
      setPhase(err instanceof ApiError && err.status === 401 ? "signed-out" : "error");
    } finally {
      inFlightRef.current = false;
    }
  }, [projectId]);

  // Debounced save on every change to the design
  useEffect(() => {
    if (json === savedJson) return;
    const timer = setTimeout(save, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [json, savedJson, save]);

  // Last-chance save when the tab closes or the user navigates away
  useEffect(() => {
    const flush = () => {
      if (latestRef.current !== savedRef.current) {
        // keepalive requests survive page unload (bodies are capped at 64 KB by browsers)
        void saveBlueprint(projectId, latestRef.current, { keepalive: true }).catch(() => {});
      }
    };
    const warnIfUnsaved = (e: BeforeUnloadEvent) => {
      if (latestRef.current !== savedRef.current) e.preventDefault();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", warnIfUnsaved);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", warnIfUnsaved);
      flush(); // in-app navigation (e.g. back to Projects)
    };
  }, [projectId]);

  const status: SaveStatus =
    phase !== "idle" ? phase : json === savedJson ? "saved" : "unsaved";

  return { status, retry: save };
}
