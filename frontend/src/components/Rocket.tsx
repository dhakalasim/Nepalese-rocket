import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { Rocket as RocketSpec } from "../types/rocket";
import { createNepalBandTexture } from "../utils/flagTexture";

// Meters -> scene units. Keeps a ~24m rocket a comfortable size on screen.
const SCALE = 0.22;

interface RocketProps {
  rocket: RocketSpec;
}

function Fin({ radius, angle }: { radius: number; angle: number }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.05, 0.55);
    s.lineTo(0.55, 0.05);
    s.lineTo(0.15, 0);
    s.closePath();
    return s;
  }, []);

  return (
    <group rotation={[0, angle, 0]} position={[0, 0, 0]}>
      <mesh
        position={[radius - 0.02, 0, -0.02]}
        rotation={[Math.PI / 2, 0, Math.PI]}
      >
        <extrudeGeometry args={[shape, { depth: 0.04, bevelEnabled: false }]} />
        <meshStandardMaterial color="#003893" metalness={0.3} roughness={0.6} />
      </mesh>
    </group>
  );
}

function EngineNozzles({ radius, count }: { radius: number; count: number }) {
  const positions = useMemo(() => {
    if (count <= 1) return [[0, 0]] as [number, number][];
    const r = radius * 0.55;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return [Math.cos(a) * r, Math.sin(a) * r] as [number, number];
    });
  }, [count, radius]);

  const flameRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!flameRef.current) return;
    const flicker = 0.85 + Math.sin(clock.elapsedTime * 18) * 0.1 + Math.random() * 0.05;
    flameRef.current.scale.set(1, flicker, 1);
  });

  const nozzleLength = radius * 0.5;

  return (
    <group>
      {positions.map(([x, z], i) => (
        <mesh key={i} position={[x, -nozzleLength / 2, z]}>
          <cylinderGeometry args={[radius * 0.18, radius * 0.28, nozzleLength, 16]} />
          <meshStandardMaterial color="#2a2a2e" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      <group ref={flameRef} position={[0, -nozzleLength - 0.18, 0]}>
        <mesh>
          <coneGeometry args={[radius * 0.4, 0.5, 16]} />
          <meshStandardMaterial
            color="#ff8a2b"
            emissive="#ff5a00"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
        <pointLight color="#ff8a2b" intensity={4} distance={4} />
      </group>
    </group>
  );
}

export default function Rocket({ rocket }: RocketProps) {
  const bandTexture = useMemo(() => createNepalBandTexture(), []);

  const stages = useMemo(
    () => [...rocket.stages].sort((a, b) => a.stage_number - b.stage_number),
    [rocket.stages]
  );

  const stackHeightM = stages.reduce((sum, s) => sum + s.height_m, 0);
  const topDiameterM = stages.at(-1)?.diameter_m ?? rocket.max_diameter_m;
  const noseHeightRawM = rocket.total_height_m - stackHeightM;
  const noseHeightM = noseHeightRawM > 0.5 ? noseHeightRawM : topDiameterM * 2;

  let bottomM = 0;
  const segments = stages.map((stage, i) => {
    const nextDiameter = stages[i + 1]?.diameter_m ?? stage.diameter_m;
    const centerM = bottomM + stage.height_m / 2;
    const segment = {
      stage,
      bottomM,
      centerM,
      radiusBottom: (stage.diameter_m / 2) * SCALE,
      radiusTop: (nextDiameter / 2) * SCALE,
      heightScene: stage.height_m * SCALE,
      centerScene: centerM * SCALE,
    };
    bottomM += stage.height_m;
    return segment;
  });

  const topM = bottomM;
  const bottomStage = stages[0];
  const bandStage = segments[Math.min(1, segments.length - 1)];

  return (
    <group>
      {segments.map((seg, i) => (
        <mesh key={seg.stage.stage_number} position={[0, seg.centerScene, 0]}>
          <cylinderGeometry
            args={[seg.radiusTop, seg.radiusBottom, seg.heightScene, 32]}
          />
          <meshStandardMaterial
            color={seg.stage.color ?? (i % 2 === 0 ? rocket.primary_color : rocket.accent_color)}
            metalness={0.35}
            roughness={0.45}
          />
        </mesh>
      ))}

      {/* Nepal-flag-inspired band, wrapped around one of the stages */}
      {bandStage && (
        <mesh position={[0, bandStage.centerScene, 0]}>
          <cylinderGeometry
            args={[
              bandStage.radiusTop * 1.01,
              bandStage.radiusTop * 1.01,
              bandStage.heightScene * 0.3,
              32,
              1,
              true,
            ]}
          />
          <meshStandardMaterial map={bandTexture} metalness={0.1} roughness={0.6} />
        </mesh>
      )}

      {/* Nose cone */}
      <mesh position={[0, topM * SCALE + (noseHeightM * SCALE) / 2, 0]}>
        <coneGeometry args={[(topDiameterM / 2) * SCALE, noseHeightM * SCALE, 32]} />
        <meshStandardMaterial color={rocket.accent_color} metalness={0.4} roughness={0.35} />
      </mesh>

      {/* Fins on the booster stage */}
      {bottomStage &&
        [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle) => (
          <Fin key={angle} radius={(bottomStage.diameter_m / 2) * SCALE} angle={angle} />
        ))}

      {/* Engines + flame at the base */}
      {bottomStage && (
        <EngineNozzles
          radius={(bottomStage.diameter_m / 2) * SCALE}
          count={bottomStage.engine_count}
        />
      )}
    </group>
  );
}
