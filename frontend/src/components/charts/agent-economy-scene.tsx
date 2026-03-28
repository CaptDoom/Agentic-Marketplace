"use client";

import { Float, Line, OrbitControls, Sphere, Stars } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

import { useMounted } from "@/hooks/use-mounted";

const points = [
  [-2.6, 0.3, 0],
  [0, 1.5, 0],
  [2.4, 0.1, 0],
  [-1.2, -1.4, 0],
  [1.5, -1.8, 0]
] as const;

function Node({ position, color }: { position: readonly [number, number, number]; color: string }) {
  return (
    <Float speed={2} rotationIntensity={0.6} floatIntensity={0.8}>
      <Sphere position={position} args={[0.35, 32, 32]}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} roughness={0.2} metalness={0.6} />
      </Sphere>
    </Float>
  );
}

export function AgentEconomyScene() {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className="relative h-[420px] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-black/40 shadow-glow">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.22),transparent_36%),radial-gradient(circle_at_80%_25%,rgba(139,92,246,0.18),transparent_28%),linear-gradient(180deg,rgba(5,7,12,0.9),rgba(5,7,12,1))]" />
        <div className="absolute inset-x-10 top-14 h-24 rounded-full bg-brand.blue/15 blur-3xl" />
        <div className="absolute bottom-12 right-8 h-28 w-28 rounded-full bg-brand.purple/20 blur-3xl" />
        <div className="absolute inset-0 grid place-items-center">
          <div className="grid grid-cols-3 gap-10">
            {["bg-brand.blue", "bg-brand.green", "bg-brand.purple", "bg-sky-400", "bg-emerald-400"].map((tone, index) => (
              <div
                key={`node-${index}`}
                className={`h-6 w-6 rounded-full ${tone} shadow-[0_0_30px_rgba(59,130,246,0.45)] ${
                  index === 1 ? "translate-y-[-18px]" : index > 2 ? "translate-y-[12px]" : ""
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[420px] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-black/40 shadow-glow">
      <Canvas camera={{ position: [0, 0, 7], fov: 50 }}>
        <color attach="background" args={["#05070c"]} />
        <ambientLight intensity={1.1} />
        <pointLight position={[3, 4, 5]} intensity={45} color="#3B82F6" />
        <pointLight position={[-4, -3, 5]} intensity={25} color="#8B5CF6" />
        <Stars radius={80} depth={40} count={2500} factor={4} saturation={0} fade speed={0.6} />

        <Node position={points[0]} color="#3B82F6" />
        <Node position={points[1]} color="#10B981" />
        <Node position={points[2]} color="#8B5CF6" />
        <Node position={points[3]} color="#60A5FA" />
        <Node position={points[4]} color="#34D399" />

        <Line points={[points[0], points[1], points[2]]} color="#3B82F6" lineWidth={1.5} transparent opacity={0.7} />
        <Line points={[points[0], points[3], points[4], points[2]]} color="#8B5CF6" lineWidth={1.4} transparent opacity={0.55} />
        <Line points={[points[1], points[4]]} color="#10B981" lineWidth={1.2} transparent opacity={0.5} />

        <OrbitControls autoRotate autoRotateSpeed={1.5} enablePan={false} enableZoom={false} />
      </Canvas>
    </div>
  );
}
