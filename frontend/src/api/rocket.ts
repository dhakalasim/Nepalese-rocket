import type { Rocket } from "../types/rocket";

// Mirrors api/index.py's FALLBACK_ROCKET so the 3D viewer still renders
// something meaningful if the API is unreachable (e.g. `vite dev` without
// `vercel dev` running alongside it).
export const FALLBACK_ROCKET: Rocket = {
  slug: "sagarmatha-1",
  name: "Sagarmatha-1",
  tagline: "Nepal's first orbital launch vehicle concept",
  country: "Nepal",
  total_height_m: 24,
  max_diameter_m: 1.4,
  payload_kg: 320,
  primary_color: "#DC143C",
  secondary_color: "#003893",
  accent_color: "#FFFFFF",
  source: "fallback",
  stages: [
    {
      stage_number: 1,
      name: "Booster Stage",
      height_m: 12,
      diameter_m: 1.4,
      engine_count: 4,
      engine_name: "Bhairav-1",
      fuel_type: "RP-1 / LOX",
      thrust_kn: 800,
      color: "#DC143C",
    },
    {
      stage_number: 2,
      name: "Second Stage",
      height_m: 6,
      diameter_m: 1.2,
      engine_count: 1,
      engine_name: "Bhairav-2",
      fuel_type: "RP-1 / LOX",
      thrust_kn: 90,
      color: "#FFFFFF",
    },
    {
      stage_number: 3,
      name: "Upper Stage",
      height_m: 3,
      diameter_m: 1.0,
      engine_count: 1,
      engine_name: "Garuda-K",
      fuel_type: "Hypergolic",
      thrust_kn: 22,
      color: "#003893",
    },
  ],
};

export async function fetchRocket(slug = "sagarmatha-1"): Promise<Rocket> {
  const res = await fetch(`/api/rocket?slug=${encodeURIComponent(slug)}`);
  if (!res.ok) {
    throw new Error(`Failed to load rocket "${slug}": ${res.status}`);
  }
  return (await res.json()) as Rocket;
}
