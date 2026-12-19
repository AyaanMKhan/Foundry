import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import UserMenu from "../components/UserMenu";
import { API_URL, logoutRequest, type Project, type User } from "../api";
import BlueprintPlot from "../components/BlueprintPlot";
import "./Projects.css";

function ProjectCard({ project }: { project: Project }) {
    const nodes = project.blueprint?.nodes?.length ?? 0;
    const edges = project.blueprint?.edges?.length ?? 0;
    return (
        <article className="sheet-card">
            <div className="sheet-card__plot">
                <BlueprintPlot blueprint={project.blueprint} />
            </div>
            <div className="title-block sheet-card__block">
                <div className="title-block__row">
                    <div className="title-block__field">
                        <span className="title-block__label">Project</span>
                        {/* The link covers the whole card (see CSS), so the sheet is one click target */}
                        <Link to={`/projects/${project.id}/blueprints`} className="title-block__value title-block__value--name sheet-card__link">
                            {project.title}
                        </Link>
                    </div>
                </div>
                <div className="title-block__row">
                    <div className="title-block__field">
                        <span className="title-block__label">Components</span>
                        <span className="title-block__value">{nodes}</span>
                    </div>
                    <div className="title-block__field">
                        <span className="title-block__label">Connections</span>
                        <span className="title-block__value">{edges}</span>
                    </div>
                </div>
                {project.description && (
                    <div className="title-block__row">
                        <div className="title-block__field">
                            <span className="title-block__label">Notes</span>
                            <span className="sheet-card__desc">{project.description}</span>
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}

function NewProjectDialog({
    open,
    onClose,
    onCreated,
}: {
    open: boolean;
    onClose: () => void;
    onCreated: (p: Project) => void;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const d = dialogRef.current;
        if (!d) return;
        if (open && !d.open) {
            setTitle("");
            setDescription("");
            setError(null);
            d.showModal();
        } else if (!open && d.open) {
            d.close();
        }
    }, [open]);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        setSubmitting(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/project/create`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: trimmed,
                    description: description.trim() || null,
                }),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok) {
                setError(typeof data?.detail === "string" ? data.detail : "Couldn't create project.");
                return;
            }
            onCreated(data as Project);
        } catch {
            setError("Couldn't reach the server.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className="new-project-dialog"
            onClose={onClose}
            onClick={(e) => {
                // Clicking the backdrop (the dialog element itself) closes it
                if (e.target === dialogRef.current) onClose();
            }}
        >
            <form onSubmit={submit}>
                <h2>New design</h2>
                <label>
                    <span>Title</span>
                    <input
                        autoFocus
                        required
                        maxLength={50}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="URL shortener"
                    />
                </label>
                <label>
                    <span>
                        Notes <span className="muted">(optional)</span>
                    </span>
                    <textarea
                        rows={3}
                        maxLength={255}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What it does, who uses it, any constraints"
                    />
                </label>
                {error && (
                    <p className="form-error" role="alert">
                        {error}
                    </p>
                )}
                <div className="dialog-actions">
                    <button type="button" className="btn btn--quiet" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn" disabled={submitting || !title.trim()}>
                        {submitting ? "Creating…" : "Create design"}
                    </button>
                </div>
            </form>
        </dialog>
    );
}

export default function ProjectsPage() {
    const [redirectTo, setRedirectTo] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [projects, setProjects] = useState<Project[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const meRes = await fetch(`${API_URL}/google_auth/me`, { credentials: "include" });
                if (meRes.status === 401) {
                    if (!cancelled) setRedirectTo("/login");
                    return;
                }
                if (!meRes.ok) throw new Error();
                const me: User = await meRes.json();
                const projRes = await fetch(`${API_URL}/project/projects`, { credentials: "include" });
                if (!projRes.ok) throw new Error();
                const list: Project[] = await projRes.json();
                if (!cancelled) {
                    setUser(me);
                    setProjects(list);
                }
            } catch {
                if (!cancelled) setError("Couldn't load your projects. Is the server running?");
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const logout = async () => {
        await logoutRequest();
        setRedirectTo("/");
    };

    if (redirectTo) return <Navigate to={redirectTo} replace />;

    return (
        <div className="projects-page">
            <header className="projects-nav">
                <Link to="/" className="wordmark">
                    Foundry
                </Link>
                {user && <UserMenu user={user} onLogout={logout} />}
            </header>

            <main className="projects-main">
                <div className="projects-head">
                    <h1>Your designs</h1>
                    {projects && projects.length > 0 && (
                        <button className="btn" onClick={() => setDialogOpen(true)}>
                            New design
                        </button>
                    )}
                </div>

                {error ? (
                    <p className="form-error" role="alert">{error}</p>
                ) : projects === null ? (
                    <p className="muted">Loading your designs…</p>
                ) : projects.length === 0 ? (
                    <div className="projects-empty">
                        <div className="projects-empty__sheet" aria-hidden="true" />
                        <div>
                            <h2>Start with a blank sheet</h2>
                            <p className="muted">
                                A design holds one system: its services, data stores and the connections between them.
                            </p>
                            <button className="btn" onClick={() => setDialogOpen(true)}>
                                Create your first design
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="projects-grid">
                        {projects.map((p) => (
                            <ProjectCard key={p.id} project={p} />
                        ))}
                    </div>
                )}
            </main>

            <NewProjectDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                onCreated={(p) => {
                    setProjects((prev) => [p, ...(prev ?? [])]);
                    setDialogOpen(false);
                }}
            />
        </div>
    );
}
