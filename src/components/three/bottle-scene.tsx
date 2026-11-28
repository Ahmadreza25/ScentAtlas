"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, type ThreeElements } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  MeshTransmissionMaterial,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

/** پروفایل لبه شیشه فلاسک با LatheGeometry — نیمرخ کشیده و کلاسیک */
function useBottleProfile() {
  return useMemo(
    () =>
      [
        [0.02, 0.0],
        [0.42, 0.0],
        [0.56, 0.05],
        [0.64, 0.18],
        [0.68, 0.5],
        [0.69, 1.0],
        [0.65, 1.45],
        [0.52, 1.68],
        [0.3, 1.82],
        [0.2, 1.92],
        [0.19, 2.1],
        [0.19, 2.16],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    [],
  );
}

/** سطح مایع کهربایی داخل شیشه — حدود ۴۵٪ ارتفاع بدنه */
function useLiquidProfile() {
  return useMemo(
    () =>
      [
        [0.02, 0.05],
        [0.36, 0.05],
        [0.5, 0.12],
        [0.58, 0.35],
        [0.6, 0.7],
        [0.58, 0.92],
        [0.42, 0.98],
        [0.02, 1.0],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    [],
  );
}

function Bottle({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const profile = useBottleProfile();
  const liquid = useLiquidProfile();

  // پارالاکس ملایم با ماوس — در حالت reduced-motion ثابت می‌ماند
  useFrame((state, delta) => {
    const g = group.current;
    if (!g || reducedMotion) return;
    const targetY = state.pointer.x * 0.45;
    const targetX = -state.pointer.y * 0.18;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, delta);
  });

  const gold: ThreeElements["meshStandardMaterial"] = {
    color: "#C6A15B",
    metalness: 1,
    roughness: 0.22,
  };

  return (
    <group ref={group} position={[0, -1.02, 0]} scale={0.96}>
      {/* بدنه شیشه‌ای */}
      <mesh castShadow>
        <latheGeometry args={[profile, 72]} />
        <MeshTransmissionMaterial
          transmission={1}
          thickness={0.5}
          roughness={0.06}
          ior={1.45}
          chromaticAberration={0.03}
          anisotropicBlur={0.06}
          attenuationColor="#2E6B5E"
          attenuationDistance={2.4}
          samples={4}
          resolution={512}
        />
      </mesh>

      {/* مایع کهربایی داخل شیشه */}
      <mesh>
        <latheGeometry args={[liquid, 64]} />
        <meshPhysicalMaterial
          color="#B98A3E"
          transparent
          opacity={0.9}
          roughness={0.24}
          transmission={0.4}
        />
      </mesh>

      {/* یقه و درپوش طلایی */}
      <mesh position={[0, 2.12, 0]}>
        <cylinderGeometry args={[0.25, 0.21, 0.13, 48]} />
        <meshStandardMaterial {...gold} />
      </mesh>
      <mesh position={[0, 2.44, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.5, 48]} />
        <meshStandardMaterial {...gold} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.72, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.06, 48]} />
        <meshStandardMaterial color="#E4C982" metalness={1} roughness={0.18} />
      </mesh>
    </group>
  );
}

/**
 * صحنه شیشه عطر سه‌بعدی هیرو: شیشه انتقال‌نور، مایع کهربایی، غبار طلایی شناور
 * و پارالاکس ماوس — همه نورپردازی به‌صورت محلی ساخته می‌شود (بدون فایل خارجی).
 */
export default function BottleScene({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.6, 4.6], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      className="!absolute inset-0"
    >
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 6, 4]} angle={0.5} penumbra={1} intensity={140} color="#E4C982" />
      <pointLight position={[-4, 2, -2]} intensity={30} color="#9FD8C4" />

      <Float
        speed={reducedMotion ? 0 : 1.3}
        rotationIntensity={reducedMotion ? 0 : 0.35}
        floatIntensity={reducedMotion ? 0 : 0.7}
        floatingRange={[-0.08, 0.08]}
      >
        <Bottle reducedMotion={reducedMotion} />
      </Float>

      {/* غبار طلایی شناور */}
      <Sparkles count={90} scale={[6.5, 4.2, 3]} size={2.6} speed={reducedMotion ? 0 : 0.32} color="#E4C982" opacity={0.7} />
      <Sparkles count={40} scale={[5, 3.4, 2.4]} size={4} speed={reducedMotion ? 0 : 0.2} color="#F8F6F0" opacity={0.5} />

      <ContactShadows position={[0, -1.12, 0]} opacity={0.4} scale={7} blur={2.6} far={2.4} color="#0a120e" />

      {/* محیط نوری محلی روشن — شیشه کریستالی می‌شود؛ بدون دانلود HDR */}
      <Environment resolution={256}>
        <color attach="background" args={["#cfc9ba"]} />
        <Lightformer intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[9, 9, 1]} color="#ffffff" />
        <Lightformer intensity={2.2} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#E4C982" />
        <Lightformer intensity={1.8} position={[4, 0.6, -1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#9FD8C4" />
        <Lightformer intensity={2.6} position={[0, 1.2, 4.5]} scale={[6, 4, 1]} color="#ffffff" />
      </Environment>
    </Canvas>
  );
}
