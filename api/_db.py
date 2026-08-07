"""Postgres connection helper shared by the API handlers."""
import os
from contextlib import contextmanager
from typing import Iterator

import psycopg
from psycopg.rows import dict_row


def database_url() -> str | None:
    return os.environ.get("DATABASE_URL")


@contextmanager
def get_cursor() -> Iterator["psycopg.Cursor"]:
    url = database_url()
    if not url:
        raise RuntimeError("DATABASE_URL is not configured")

    conn = psycopg.connect(url, row_factory=dict_row)
    try:
        with conn.cursor() as cur:
            yield cur
    finally:
        conn.close()
