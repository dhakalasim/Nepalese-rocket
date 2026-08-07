import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Environment } from "@react-three/drei";
import Rocket from "./Rocket";
import LaunchPad from "./LaunchPad";
import type { Rocket as RocketSpec } from "../types/rocket";

const SCALE = 0.22;

export default function Scene({ rocket }: { rocket: RocketSpec }) {
  const heightScene = rocket.total_height_m * SCALE;
  const baseRadiusScene = (rocket.max_diameter_m / 2) * SCALE;

  return (
    <Canvas
      shadows
      camera={{ position: [8, heightScene * 0.55, 9], fov: 45 }}
      dpr={[1, 2]}
    >
      <color attach="background" args={["#05070d"]} />
      <fog attach="fog" args={["#05070d", 20, 60]} />

      <ambientLight intensity={0.35} />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 3, -4]} intensity={0.4} color="#4d6bff" />

      <Suspense fallback={null}>
        <Rocket rocket={rocket} />
        <LaunchPad radius={baseRadiusScene} />
        <Stars radius={80} depth={40} count={3000} factor={3} fade speed={0.5} />
        <Environment preset="night" />
      </Suspense>

      <OrbitControls
        enableDamping
        autoRotate
        autoRotateSpeed={0.6}
        minDistance={4}
        maxDistance={30}
        target={[0, heightScene * 0.4, 0]}
        maxPolarAngle={Math.PI / 2 - 0.02}
      />
    </Canvas>
  );
}
