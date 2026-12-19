export const API_URL = "/api";

export type User = {
    id: string;
    email: string;
    name: string;
    google_id: string | null;
};

export async function logoutRequest() {
    await fetch(`${API_URL}/google_auth/logout`, {
        method: "POST",
        credentials: "include",
    });
}

// ---------- Projects & blueprints ----------

/** The saved design, as the backend stores it. */
export type BlueprintJSON = {
    nodes: {
        id: string;
        type: string;
        position: { x: number; y: number };
        data: { serviceId: string; name?: string | null };
    }[];
    edges: {
        id: string;
        source: string;
        target: string;
        sourceHandle?: string | null;
        targetHandle?: string | null;
    }[];
};

export type Project = {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    blueprint: BlueprintJSON | null;
};

/** Thrown for a non-2xx response; `status` lets callers handle 401 and 404. */
export class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export async function fetchProject(projectId: string, signal?: AbortSignal): Promise<Project> {
    const res = await fetch(`${API_URL}/project/${projectId}`, { credentials: "include", signal });
    if (!res.ok) throw new ApiError(res.status, `Loading project failed (${res.status})`);
    return res.json();
}

/**
 * Replaces the project's whole blueprint (PATCH only touches the blueprint field).
 * `keepalive` lets the request finish while the page is closing.
 */
export async function saveBlueprint(
    projectId: string,
    blueprintJson: string,
    { keepalive = false } = {},
): Promise<void> {
    const res = await fetch(`${API_URL}/project/${projectId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: `{"blueprint":${blueprintJson}}`,
        keepalive,
    });
    if (!res.ok) throw new ApiError(res.status, `Saving failed (${res.status})`);
}
