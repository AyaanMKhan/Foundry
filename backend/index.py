"""Vercel entrypoint.

The modules in app/ import each other as top-level modules (`from database
import ...`), so app/ has to be on sys.path before main is imported.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "app"))

from main import app  # noqa: E402

__all__ = ["app"]
