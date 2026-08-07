#!/usr/bin/env python3
"""Apply db/schema.sql and db/seed.sql against DATABASE_URL.

Usage:
    DATABASE_URL=postgres://... python scripts/seed_db.py
"""
import os
import pathlib
import sys

import psycopg

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main() -> None:
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        print("DATABASE_URL is not set.", file=sys.stderr)
        sys.exit(1)

    schema_sql = (ROOT / "db" / "schema.sql").read_text()
    seed_sql = (ROOT / "db" / "seed.sql").read_text()

    conn = psycopg.connect(database_url)
    try:
        with conn.cursor() as cur:
            cur.execute(schema_sql)
            cur.execute(seed_sql)
        conn.commit()
    finally:
        conn.close()
    print("Schema applied and rocket data seeded.")


if __name__ == "__main__":
    main()
