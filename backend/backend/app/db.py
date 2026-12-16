"""Oracle connection pool + transactional helpers (python-oracledb, thin mode)."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Iterator

import oracledb

from .config import settings

_pool: oracledb.Pool | None = None


def get_pool() -> oracledb.Pool:
    global _pool
    if _pool is None:
        _pool = oracledb.create_pool(
            user=settings.oracle_user,
            password=settings.oracle_password,
            dsn=settings.oracle_dsn,
            min=1,
            max=4,
            increment=1,
        )
    return _pool


@contextmanager
def transaction() -> Iterator[oracledb.Connection]:
    """Explicit unit of work: COMMIT on success, ROLLBACK on any error.

    Guarantees we never leave a half-created farmer profile (spec section 41).
    """
    conn = get_pool().acquire()
    try:
        yield conn
    except Exception:
        conn.rollback()
        raise
    else:
        conn.commit()
    finally:
        conn.close()


@contextmanager
def read_conn() -> Iterator[oracledb.Connection]:
    conn = get_pool().acquire()
    try:
        yield conn
    finally:
        conn.close()


def insert_returning(conn: oracledb.Connection, sql: str, binds: dict) -> int:
    """Execute an INSERT with seq.NEXTVAL ... RETURNING pk INTO :id, return the id."""
    cur = conn.cursor()
    new_id = cur.var(int)
    cur.execute(sql, {**binds, "new_id": new_id})
    value = new_id.getvalue()
    cur.close()
    return int(value[0] if isinstance(value, list) else value)
