import type { CSSProperties } from "react";
import type { Rocket } from "../types/rocket";

interface OverlayPanelProps {
  rocket: Rocket;
  status: "loading" | "live" | "demo" | "offline";
}

const statusCopy: Record<OverlayPanelProps["status"], string> = {
  loading: "Connecting to mission control…",
  live: "Live data from Postgres",
  demo: "API reachable — demo spec (no DATABASE_URL set)",
  offline: "Offline — showing cached spec",
};

export default function OverlayPanel({ rocket, status }: OverlayPanelProps) {
  return (
    <div style={panelStyle}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <span style={{ fontSize: 12, letterSpacing: 2, color: "#DC143C" }}>
          NEPAL
        </span>
        <span style={{ fontSize: 12, letterSpacing: 2, color: "#5b7bff" }}>
          SPACE PROGRAM
        </span>
      </div>
      <h1 style={{ margin: "6px 0 2px", fontSize: 28 }}>{rocket.name}</h1>
      {rocket.tagline && (
        <p style={{ margin: "0 0 12px", opacity: 0.7, fontSize: 14 }}>
          {rocket.tagline}
        </p>
      )}

      <div style={statsGrid}>
        <Stat label="Height" value={`${rocket.total_height_m.toFixed(1)} m`} />
        <Stat label="Diameter" value={`${rocket.max_diameter_m.toFixed(2)} m`} />
        <Stat
          label="Payload"
          value={rocket.payload_kg ? `${rocket.payload_kg.toFixed(0)} kg` : "—"}
        />
        <Stat label="Stages" value={String(rocket.stages.length)} />
      </div>

      <div style={{ marginTop: 14, borderTop: "1px solid #ffffff22", paddingTop: 10 }}>
        {[...rocket.stages]
          .sort((a, b) => a.stage_number - b.stage_number)
          .map((s) => (
            <div key={s.stage_number} style={stageRow}>
              <span style={{ opacity: 0.55 }}>S{s.stage_number}</span>
              <span>{s.name}</span>
              <span style={{ opacity: 0.7 }}>
                {s.engine_count}× {s.engine_name ?? "engine"}
              </span>
            </div>
          ))}
      </div>

      <div style={{ marginTop: 12, fontSize: 11, opacity: 0.55 }}>
        <span
          style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: 3,
            marginRight: 6,
            background:
              status === "live"
                ? "#4ade80"
                : status === "demo"
                  ? "#60a5fa"
                  : status === "offline"
                    ? "#f59e0b"
                    : "#9ca3af",
          }}
        />
        {statusCopy[status]}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, opacity: 0.55 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 600 }}>{value}</div>
    </div>
  );
}

const panelStyle: CSSProperties = {
  position: "absolute",
  top: 24,
  left: 24,
  maxWidth: 320,
  padding: "18px 20px",
  borderRadius: 14,
  background: "rgba(10, 12, 20, 0.6)",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(255,255,255,0.08)",
  pointerEvents: "none",
};

const statsGrid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "8px 16px",
};

const stageRow: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "24px 1fr auto",
  gap: 8,
  fontSize: 13,
  padding: "3px 0",
};
