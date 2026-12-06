import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei/core/Environment";
import { Lightformer } from "@react-three/drei/core/Lightformer";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Shape, type Group, MathUtils } from "three";

type SteelProps = {
  angle: number;
  active: boolean;
  scrollGlintRef?: RefObject<number>;
  dragRef?: RefObject<{ x: number; y: number }>;
};

function Sculpture({
  angle,
  scrollGlintRef,
  dragRef,
}: Omit<SteelProps, "active">) {
  const root = useRef<Group>(null);
  const facets = useMemo(() => {
    const face = new Shape();
    face.moveTo(-1, -0.11);
    face.quadraticCurveTo(1.4, -0.12, 2.97, 0.18);
    face.quadraticCurveTo(3.18, 0.24, 3.38, 0.46);
    face.quadraticCurveTo(1.5, 0.14, -1, 0.12);
    face.closePath();

    const edge = new Shape();
    edge.moveTo(-1, -0.11);
    edge.quadraticCurveTo(1.4, -0.12, 2.97, 0.18);
    edge.quadraticCurveTo(3.18, 0.24, 3.38, 0.46);
    edge.quadraticCurveTo(2.55, -0.005, -1, -0.045);
    edge.closePath();
    return { face, edge };
  }, []);

  useFrame(({ clock, pointer }, dt) => {
    if (!root.current) return;
    const drag = dragRef?.current;
    const glint = scrollGlintRef?.current ?? 0;

    root.current.position.y = Math.sin(clock.elapsedTime * 0.85) * 0.045;
    root.current.rotation.x = MathUtils.damp(
      root.current.rotation.x,
      angle + (drag?.y ?? 0) + pointer.y * 0.42,
      5,
      dt,
    );
    root.current.rotation.y = MathUtils.damp(
      root.current.rotation.y,
      (drag?.x ?? 0) + glint + pointer.x * 0.25,
      5,
      dt,
    );
  });

  return (
    <group ref={root} rotation={[0.18, 0, 0.17]}>
      <mesh>
        <extrudeGeometry
          args={[
            facets.face,
            {
              depth: 0.045,
              bevelEnabled: true,
              bevelSize: 0.012,
              bevelThickness: 0.009,
              bevelSegments: 2,
              steps: 1,
            },
          ]}
        />
        <meshPhysicalMaterial
          color="#a7b2b8"
          metalness={0.96}
          roughness={0.14}
          clearcoat={0.7}
          clearcoatRoughness={0.12}
        />
      </mesh>
      <mesh position-z={0.067}>
        <shapeGeometry args={[facets.edge]} />
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={0.9}
          roughness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>
      <group position-x={-1.9} rotation-z={Math.PI / 2}>
        <mesh>
          <capsuleGeometry args={[0.125, 1.55, 4, 16]} />
          <meshStandardMaterial color="#3f1514" roughness={0.77} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} position-y={i * 0.128 - 0.7}>
            {[-0.47, 0.47].map((tilt) => (
              <mesh key={tilt} rotation={[Math.PI / 2 + tilt, 0, 0]}>
                <torusGeometry args={[0.135, 0.028, 5, 20]} />
                <meshStandardMaterial color="#332b26" roughness={0.82} />
              </mesh>
            ))}
          </group>
        ))}
        {[-0.84, 0.84].map((p) => (
          <mesh key={p} position-y={p}>
            <cylinderGeometry args={[0.15, 0.15, 0.11, 24]} />
            <meshStandardMaterial
              color="#bc8a44"
              roughness={0.29}
              metalness={0.88}
            />
          </mesh>
        ))}
      </group>
      <mesh position-x={-1.02} rotation-z={Math.PI / 2} scale={[1, 1, 0.76]}>
        <cylinderGeometry args={[0.31, 0.31, 0.09, 40]} />
        <meshStandardMaterial
          color="#b59256"
          metalness={0.95}
          roughness={0.36}
        />
      </mesh>
    </group>
  );
}

export default function Steel({
  angle,
  active,
  scrollGlintRef,
  dragRef,
}: SteelProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.3], fov: 36 }}
      dpr={[1, 1.35]}
      frameloop={active ? "always" : "never"}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[2, 4, 5]} intensity={3} />
      <Environment resolution={64} frames={1}>
        <Lightformer
          color="#f8f9fc"
          intensity={4.5}
          position={[0, 3.2, 3]}
          scale={[10, 2, 1]}
        />
        <Lightformer
          color="#f0455b"
          intensity={3.2}
          position={[0, -2.2, 1.5]}
          scale={[12, 1.2, 1]}
        />
        <Lightformer
          color="#ff9c59"
          intensity={2.4}
          position={[4, 0.5, 2]}
          scale={[2, 6, 1]}
        />
      </Environment>
      <Sculpture
        angle={angle}
        scrollGlintRef={scrollGlintRef}
        dragRef={dragRef}
      />
      {innerWidth > 1024 && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.23} luminanceThreshold={1} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
