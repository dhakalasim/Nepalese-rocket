import { useEffect, useState } from "react";
import Scene from "./components/Scene";
import OverlayPanel from "./components/OverlayPanel";
import { fetchRocket, FALLBACK_ROCKET } from "./api/rocket";
import type { Rocket } from "./types/rocket";

type Status = "loading" | "live" | "demo" | "offline";

export default function App() {
  const [rocket, setRocket] = useState<Rocket>(FALLBACK_ROCKET);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let cancelled = false;

    fetchRocket()
      .then((data) => {
        if (!cancelled) {
          setRocket(data);
          setStatus(data.source === "database" ? "live" : "demo");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRocket(FALLBACK_ROCKET);
          setStatus("offline");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <Scene rocket={rocket} />
      <OverlayPanel rocket={rocket} status={status} />
    </div>
  );
}
