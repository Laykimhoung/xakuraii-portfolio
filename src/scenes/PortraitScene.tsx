import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei/core/Texture";
import { MathUtils, Vector2, type Mesh } from "three";
import frag from "../shaders/portrait.glsl?raw";
export type PortraitProps = {
  awake: boolean;
  locked: boolean;
  active: boolean;
  ready: () => void;
  onIntro: () => void;
};
const vert =
  "varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
function Portrait({ awake, locked, ready, onIntro }: PortraitProps) {
  const [realFace, armor] = useTexture([
    "/media/org-version.webp",
    "/media/xakuraii-version.webp",
  ]);
  const uniforms = useMemo(
    () => ({
      realFace: { value: realFace },
      armor: { value: armor },
      time: { value: 0 },
      burn: { value: 0 },
      cursor: { value: new Vector2(0.5, 0.5) },
      reveal: { value: 0 },
      full: { value: 0 },
    }),
    [realFace, armor],
  );
  const mesh = useRef<Mesh>(null),
    target = useRef(new Vector2(0.5, 0.5)),
    elapsed = useRef(0),
    started = useRef(false),
    done = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const resume = () => invalidate();
    window.addEventListener("theme-transition-end", resume);
    return () => window.removeEventListener("theme-transition-end", resume);
  }, [invalidate]);
  useFrame(({ viewport, invalidate }, dt) => {
    if (document.documentElement.dataset.themeTransition === "active") return;
    if (!started.current) {
      ready();
      started.current = true;
    }
    elapsed.current += Math.min(dt, 0.5);
    const t = elapsed.current;
    uniforms.time.value = t;
    if (t < 2.5) uniforms.burn.value = MathUtils.smoothstep(t, 0.15, 2.5);
    else {
      if (!done.current) {
        onIntro();
        done.current = true;
      }
      uniforms.burn.value = MathUtils.damp(
        uniforms.burn.value,
        1,
        4.8,
        Math.min(dt, 0.1),
      );
    }
    uniforms.reveal.value = MathUtils.damp(uniforms.reveal.value, awake ? 1 : 0, 7, dt);
    uniforms.full.value = MathUtils.damp(uniforms.full.value, locked ? 1 : 0, 7, dt);
    if (!done.current || awake || uniforms.reveal.value > .001 || Math.abs(uniforms.burn.value - 1) > 0.0005)
      invalidate();
    uniforms.cursor.value.lerp(target.current, Math.min(1, dt * 10));
    if (mesh.current) {
      mesh.current.scale.set(viewport.width, viewport.height, 1);
      mesh.current.rotation.y = (uniforms.cursor.value.x - .5) * 0.015;
    }
  });
  return (
    <mesh ref={mesh} onPointerMove={(event) => { if (event.uv) target.current.copy(event.uv); }}>
      <planeGeometry />
      <shaderMaterial
        args={[{ uniforms }]}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
export default function PortraitScene(props: PortraitProps) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 3], zoom: 100 }}
      dpr={[1, window.innerWidth < 700 ? 1 : 1.4]}
      frameloop={props.active ? "demand" : "never"}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
    >
      <Portrait {...props} />
    </Canvas>
  );
}

