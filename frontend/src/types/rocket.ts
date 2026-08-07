export interface Stage {
  stage_number: number;
  name: string;
  height_m: number;
  diameter_m: number;
  engine_count: number;
  engine_name: string | null;
  fuel_type: string | null;
  thrust_kn: number | null;
  color: string | null;
}

export interface Rocket {
  slug: string;
  name: string;
  tagline: string | null;
  country: string;
  total_height_m: number;
  max_diameter_m: number;
  payload_kg: number | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  stages: Stage[];
  source?: "database" | "fallback";
}
