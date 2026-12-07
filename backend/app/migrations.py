from sqlalchemy import Connection, Engine, inspect, text


def make_project_titles_unique_per_user(engine: Engine) -> None:
    """Upgrade a projects table made when titles were unique across all users.

    create_all() never alters existing tables. Does nothing once upgraded, and on
    SQLite, which can't drop a constraint.
    """
    if engine.dialect.name != "postgresql" or not _has_old_rule(engine):
        return
    with engine.begin() as conn:
        # Several instances can start at once: let one upgrade while the rest wait
        conn.execute(text("SELECT pg_advisory_xact_lock(727001)"))
        if _has_old_rule(conn):
            conn.execute(text("ALTER TABLE projects DROP CONSTRAINT projects_title_key"))
            conn.execute(text(
                "ALTER TABLE projects ADD CONSTRAINT uq_projects_user_title UNIQUE (user_id, title)"
            ))


def _has_old_rule(bind: Engine | Connection) -> bool:
    constraints = inspect(bind).get_unique_constraints("projects")
    return any(c["name"] == "projects_title_key" for c in constraints)
