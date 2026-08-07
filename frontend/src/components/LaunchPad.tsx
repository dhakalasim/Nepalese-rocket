export default function LaunchPad({ radius }: { radius: number }) {
  const towerHeight = 3.2;
  return (
    <group position={[0, -0.05, 0]}>
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[radius * 3.4, radius * 3.8, 0.1, 48]} />
        <meshStandardMaterial color="#3a3a40" metalness={0.2} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[radius * 1.3, radius * 1.3, 0.4, 32]} />
        <meshStandardMaterial color="#111114" metalness={0.1} roughness={1} />
      </mesh>

      {/* Simple gantry tower */}
      <group position={[radius * 3, 0, 0]}>
        <mesh position={[0, towerHeight / 2, 0]}>
          <boxGeometry args={[0.18, towerHeight, 0.18]} />
          <meshStandardMaterial color="#8a8a90" metalness={0.5} roughness={0.5} />
        </mesh>
        {[0.6, 1.6, 2.6].map((y) => (
          <mesh key={y} position={[-radius * 1.1, y, 0]}>
            <boxGeometry args={[radius * 2.2, 0.06, 0.06]} />
            <meshStandardMaterial color="#8a8a90" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
