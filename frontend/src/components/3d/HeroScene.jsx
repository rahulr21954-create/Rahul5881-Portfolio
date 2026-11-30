import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";

function PlasmaRibbon({
  points,
  color,
  pulseColor,
  speed = 0.25,
  radius = 0.016,
  reducedMotion,
}) {
  const orbRef = useRef(null);
  const trailRef = useRef(null);

  const { curve, tubeGeo, trailGeo } = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(...p));
    const catmullCurve = new THREE.CatmullRomCurve3(
      vectors,
      false,
      "catmullrom",
      0.5
    );
    const fullTube = new THREE.TubeGeometry(catmullCurve, 120, radius, 10, false);
    const glowTube = new THREE.TubeGeometry(
      catmullCurve,
      120,
      radius * 2.2,
      10,
      false
    );
    return { curve: catmullCurve, tubeGeo: fullTube, trailGeo: glowTube };
  }, [points, radius]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = (state.clock.elapsedTime * speed) % 1;

    if (orbRef.current) {
      const pos = curve.getPointAt(t);
      orbRef.current.position.copy(pos);
    }

    if (trailRef.current) {
      trailRef.current.material.opacity =
        0.16 + Math.sin(state.clock.elapsedTime * 2.5) * 0.05;
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial color={color} transparent opacity={0.75} />
      </mesh>

      <mesh ref={trailRef} geometry={trailGeo}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={orbRef}>
        <sphereGeometry args={[radius * 3.4, 14, 14]} />
        <meshBasicMaterial
          color={pulseColor}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function PlasmaStreamSystem({ reducedMotion }) {
  const groupRef = useRef(null);
  const { viewport } = useThree();

  // Mobile portrait screen par automatically compact scale (no overflow!)
  const responsiveScale = Math.min(1, viewport.width / 5.4);

  const ribbons = useMemo(
    () => [
      {
        points: [
          [-2.2, -1.4, -0.6],
          [-1.0, -0.45, 0.4],
          [0.2, 0.15, 0.55],
          [1.2, 0.85, -0.2],
          [2.1, 1.5, -0.7],
        ],
        color: "#FF784F",
        pulseColor: "#FFD6C4",
        speed: 0.22,
        radius: 0.016,
      },
      {
        points: [
          [-2.1, 1.5, -0.5],
          [-0.9, 0.55, 0.45],
          [0.15, -0.15, 0.5],
          [1.15, -0.8, -0.2],
          [2.1, -1.4, -0.6],
        ],
        color: "#A78BFA",
        pulseColor: "#EFE9FF",
        speed: 0.18,
        radius: 0.015,
      },
      {
        points: [
          [-1.9, 0.45, -0.4],
          [-0.85, 1.45, 0.25],
          [0.1, 1.7, 0.35],
          [1.0, 1.4, 0.15],
          [1.95, 0.4, -0.5],
        ],
        color: "#FF784F",
        pulseColor: "#FFFFFF",
        speed: 0.26,
        radius: 0.014,
      },
      {
        points: [
          [-1.95, -0.6, -0.35],
          [-0.7, -1.35, 0.28],
          [0.3, -1.3, 0.4],
          [1.3, -0.4, 0.15],
          [2.05, 0.7, -0.55],
        ],
        color: "#A78BFA",
        pulseColor: "#FF9E80",
        speed: 0.2,
        radius: 0.013,
      },
    ],
    []
  );

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.35) * 0.12;
    groupRef.current.rotation.x =
      Math.cos(state.clock.elapsedTime * 0.28) * 0.07;
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.5) * 0.08;
  });

  return (
    <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.15}>
      <group ref={groupRef} scale={responsiveScale}>
        {ribbons.map((ribbon, idx) => (
          <PlasmaRibbon
            key={idx}
            {...ribbon}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
    </Float>
  );
}

function ParticleField({ count = 220 }) {
  const pointsRef = useRef(null);
  const { viewport } = useThree();
  const spreadX = Math.min(4.8, viewport.width * 0.85);
  const spreadY = Math.min(4.8, viewport.height * 0.85);

  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      values[i * 3] = (((i * 37) % 100) / 100 - 0.5) * spreadX;
      values[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * spreadY;
      values[i * 3 + 2] = (((i * 19) % 100) / 100 - 0.5) * 2.2;
    }
    return values;
  }, [count, spreadX, spreadY]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#BCA8FF"
        size={0.018}
        transparent
        opacity={0.55}
        sizeAttenuation
      />
    </points>
  );
}

function SceneContent({ reducedMotion }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[2.2, 2.2, 3]} color="#FF784F" intensity={2.2} />
      <pointLight position={[-2.2, -2, 2.5]} color="#A78BFA" intensity={2} />

      <ParticleField />
      <PlasmaStreamSystem reducedMotion={reducedMotion} />
    </>
  );
}

export default function HeroScene({ reducedMotion = false }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 6.8], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        }}
        frameloop={reducedMotion ? "demand" : "always"}
      >
        <SceneContent reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}