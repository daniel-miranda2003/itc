from __future__ import annotations
from contextlib import contextmanager
from collections.abc import Generator
from urllib.parse import urlsplit, urlunsplit
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker, Session
from app.core.config import get_settings

class Base(DeclarativeBase):
    pass

_engine = None
_SessionFactory: sessionmaker[Session] | None = None

def normalize_database_url(url: str, driver: str = "psycopg") -> str:
    if url.startswith("postgresql+psycopg2://") or url.startswith("postgresql+psycopg://"):
        base = url
    elif url.startswith("postgresql://"):
        base = url.replace("postgresql://", f"postgresql+{driver}://", 1)
    elif url.startswith("postgres://"):
        base = url.replace("postgres://", f"postgresql+{driver}://", 1)
    else:
        base = url
    parts = urlsplit(base)
    if parts.query:
        base = urlunsplit((parts.scheme, parts.netloc, parts.path, "", parts.fragment))
    return base

def get_engine():
    global _engine, _SessionFactory
    if _engine is None:
        raw = get_settings().database_url
        last_exc: Exception | None = None
        for driver in ("psycopg", "psycopg2"):
            try:
                url = normalize_database_url(raw, driver=driver)
                _engine = create_engine(
                    url,
                    pool_pre_ping=True,
                    pool_size=5,
                    max_overflow=10,
                    future=True,
                )
                _engine.dialect.import_dbapi()
                break
            except ModuleNotFoundError as exc:
                last_exc = exc
                _engine = None
                continue
        if _engine is None:
            raise RuntimeError(
                "No se encontró driver PostgreSQL. Instala 'psycopg[binary]' o "
                f"'psycopg2-binary'. Detalle: {last_exc}"
            ) from last_exc
        _SessionFactory = sessionmaker(
            bind=_engine, autoflush=False, expire_on_commit=False, future=True
        )
    return _engine

def get_session_factory() -> sessionmaker[Session]:
    get_engine()
    assert _SessionFactory is not None
    return _SessionFactory

@contextmanager
def session_scope() -> Generator[Session, None, None]:
    factory = get_session_factory()
    session = factory()
    try:
        yield session
    finally:
        session.close()
