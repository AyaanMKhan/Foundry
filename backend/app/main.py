import os
import secrets

from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from models.user import User
from database import Base, engine
from migrations import make_project_titles_unique_per_user
from starlette.middleware.sessions import SessionMiddleware
from router.oauth import google_auth
from router import project as project_router

Base.metadata.create_all(bind=engine)
make_project_titles_unique_per_user(engine)
app = FastAPI(title="Foundry")

# The session cookie is what proves who is logged in, so its key must stay out of git
DEPLOYED = os.getenv("VERCEL_ENV") in ("production", "preview")
SESSION_SECRET = os.getenv("SESSION_SECRET")
if not SESSION_SECRET:
    if DEPLOYED:
        raise RuntimeError("Missing SESSION_SECRET environment variable")
    # Local fallback: works, but logs everyone out on each restart
    SESSION_SECRET = secrets.token_hex(32)

origins = ["http://localhost:5173"]

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"]
)



# Vercel forwards the full /api/... path to this service, so routes live under /api
# router/user.py (list/create any user) is deliberately not mounted: there is no
# admin role to protect it with. Accounts are created by Google login.
app.include_router(google_auth.google_router, prefix="/api")
app.include_router(project_router.project_router, prefix="/api")
app.add_middleware(SessionMiddleware, secret_key=SESSION_SECRET, https_only=DEPLOYED)