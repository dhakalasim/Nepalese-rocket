"""FastAPI backend serving rocket specs to the React/Three.js frontend.

Deployed on Vercel as a single Python serverless function; vercel.json
rewrites every /api/* request here and FastAPI's own router dispatches
by path. Reads rocket + stage data from Postgres. If DATABASE_URL isn't
configured (e.g. a fresh local checkout before the DB is provisioned),
it serves the same data from an in-memory fallback so the frontend
still has something to render.
"""
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from _db import database_url, get_cursor

app = FastAPI(title="Nepalese Rocket API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

FALLBACK_ROCKET = {
    "slug": "sagarmatha-1",
    "name": "Sagarmatha-1",
    "tagline": "Nepal's first orbital launch vehicle concept",
    "country": "Nepal",
    "total_height_m": 24.0,
    "max_diameter_m": 1.4,
    "payload_kg": 320.0,
    "primary_color": "#DC143C",
    "secondary_color": "#003893",
    "accent_color": "#FFFFFF",
    "stages": [
        {
            "stage_number": 1,
            "name": "Booster Stage",
            "height_m": 12.0,
            "diameter_m": 1.4,
            "engine_count": 4,
            "engine_name": "Bhairav-1",
            "fuel_type": "RP-1 / LOX",
            "thrust_kn": 800.0,
            "color": "#DC143C",
        },
        {
            "stage_number": 2,
            "name": "Second Stage",
            "height_m": 6.0,
            "diameter_m": 1.2,
            "engine_count": 1,
            "engine_name": "Bhairav-2",
            "fuel_type": "RP-1 / LOX",
            "thrust_kn": 90.0,
            "color": "#FFFFFF",
        },
        {
            "stage_number": 3,
            "name": "Upper Stage",
            "height_m": 3.0,
            "diameter_m": 1.0,
            "engine_count": 1,
            "engine_name": "Garuda-K",
            "fuel_type": "Hypergolic",
            "thrust_kn": 22.0,
            "color": "#003893",
        },
    ],
    "source": "fallback",
}


def _fetch_rocket(slug: str) -> Optional[dict]:
    with get_cursor() as cur:
        cur.execute(
            """
            SELECT slug, name, tagline, country, total_height_m, max_diameter_m,
                   payload_kg, primary_color, secondary_color, accent_color, id
            FROM rockets WHERE slug = %s
            """,
            (slug,),
        )
        rocket = cur.fetchone()
        if not rocket:
            return None

        cur.execute(
            """
            SELECT stage_number, name, height_m, diameter_m, engine_count,
                   engine_name, fuel_type, thrust_kn, color
            FROM stages WHERE rocket_id = %s ORDER BY stage_number ASC
            """,
            (rocket["id"],),
        )
        stages = cur.fetchall()

    rocket = dict(rocket)
    rocket.pop("id")
    rocket["stages"] = [dict(stage) for stage in stages]
    rocket["source"] = "database"
    return rocket


def _list_rockets() -> list[dict]:
    with get_cursor() as cur:
        cur.execute("SELECT slug, name, tagline FROM rockets ORDER BY id ASC")
        return [dict(row) for row in cur.fetchall()]


@app.get("/api/health")
def health():
    return {"status": "ok", "database_configured": database_url() is not None}


@app.get("/api/rockets")
def list_rockets():
    if not database_url():
        return [{"slug": FALLBACK_ROCKET["slug"], "name": FALLBACK_ROCKET["name"], "tagline": FALLBACK_ROCKET["tagline"]}]
    return _list_rockets()


@app.get("/api/rocket")
def get_rocket(slug: str = "sagarmatha-1"):
    if not database_url():
        if slug != FALLBACK_ROCKET["slug"]:
            raise HTTPException(status_code=404, detail="Rocket not found")
        return FALLBACK_ROCKET

    rocket = _fetch_rocket(slug)
    if not rocket:
        raise HTTPException(status_code=404, detail="Rocket not found")
    return rocket
