import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from pathlib import Path


env_path = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=env_path)
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./database.db")
# Hosted Postgres gives postgres:// or postgresql:// URLs; select the psycopg 3 driver
for scheme in ("postgres://", "postgresql://"):
    if DATABASE_URL.startswith(scheme):
        DATABASE_URL = "postgresql+psycopg://" + DATABASE_URL.removeprefix(scheme)
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass



def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()