# Nepalese-rocket 🇳🇵

An interactive 3D model of **Sagarmatha-1** — a concept orbital launch
vehicle for Nepal. The rocket's geometry is driven entirely by data:
Postgres stores each stage's dimensions and engines, a FastAPI backend
serves that as JSON, and the React/Three.js frontend builds the 3D
model from the response.

## Stack

- **Frontend** — React + TypeScript + Vite, 3D via
  [react-three-fiber](https://docs.pmnd.rs/react-three-fiber) / three.js
  (`frontend/`)
- **Backend** — Python + FastAPI, deployed as a Vercel serverless
  function (`api/index.py`)
- **Database** — Postgres (`db/schema.sql`, `db/seed.sql`)
- **Deployment** — Vercel (static frontend + Python function in one
  project)

## Project layout

```
frontend/   React + Vite app; 3D rocket, scene, overlay UI
api/        FastAPI app (api/index.py) — GET /api/rocket, /api/rockets, /api/health
db/         schema.sql + seed.sql for the rockets/stages tables
scripts/    seed_db.py — applies schema.sql + seed.sql to DATABASE_URL
vercel.json Wires the frontend build + Python API into one deployment
```

If `DATABASE_URL` isn't set, the API and the frontend both fall back to
an in-memory copy of the same Sagarmatha-1 spec, so the viewer always
renders something — the overlay panel tells you which source you're
looking at ("Live data from Postgres" vs. "demo spec").

## Local development

You'll need Node 18+, Python 3.11+, and (optionally, for live data) a
Postgres database.

**1. Install dependencies**

```bash
cd frontend && npm install
cd ../api && pip install -r requirements.txt
```

**2. (Optional) Provision the database**

This repo's dev environment already has a local Postgres 16 running via
Homebrew (`brew services list`), with a `nepalese_rocket` database
seeded and `DATABASE_URL` saved in the (gitignored) `.env` file at the
repo root — `vercel dev` and the FastAPI backend both pick it up
automatically, so you shouldn't need to redo this. To set it up
elsewhere:

```bash
createdb nepalese_rocket
export DATABASE_URL=postgres://user:password@host:5432/nepalese_rocket
python scripts/seed_db.py
```

**3. Run both together with the Vercel CLI** (recommended — matches
production routing):

```bash
npm install -g vercel   # if you don't have it
vercel dev
```

**Or run them separately:**

```bash
# Terminal 1 — API on :3000 (matches frontend/vite.config.ts's proxy)
cd api && DATABASE_URL=... uvicorn index:app --port 3000

# Terminal 2 — frontend on :5173
cd frontend && npm run dev
```

Open the printed local URL — you should see the rocket on its launch
pad with a stats panel in the top-left corner.

## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel, or run `vercel`
   from the repo root.
2. Provision Postgres (Vercel Postgres, Neon, or Supabase all work) and
   set `DATABASE_URL` in Project Settings → Environment Variables.
3. Run `python scripts/seed_db.py` once (locally, pointed at the
   production `DATABASE_URL`) to create the tables and seed
   Sagarmatha-1.
4. Deploy: `vercel --prod`.

`vercel.json` builds `frontend/` as the static site and auto-detects
`api/index.py` as a Python serverless function; `/api/*` requests are
rewritten to it so FastAPI's own router can dispatch by path.

## Customizing the rocket

Everything the 3D model needs — stage count, heights, diameters, engine
counts, colors — lives in the `rockets` / `stages` tables. Add a row,
adjust `db/seed.sql`, or `INSERT` directly into Postgres and the model
updates without any frontend code changes; `GET /api/rocket?slug=...`
accepts any seeded rocket's slug.
