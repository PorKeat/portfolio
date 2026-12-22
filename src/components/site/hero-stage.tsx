"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

type PointerState = { x: number; y: number };

const BRAND = "#ff4a1c";

function configureTexture(source: THREE.Texture) {
  const texture = source.clone();
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function makeShadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(13,14,17,0.5)");
  g.addColorStop(0.45, "rgba(13,14,17,0.24)");
  g.addColorStop(1, "rgba(13,14,17,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function CharacterRig({
  pointerRef,
  scrollRef,
  revealed,
  onReady,
}: {
  pointerRef: RefObject<PointerState>;
  scrollRef: RefObject<number>;
  revealed: boolean;
  onReady: () => void;
}) {
  const { viewport } = useThree();
  const figure = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Group>(null);
  const maskGroup = useRef<THREE.Group>(null);
  const maskMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const lift = useRef(0);
  const revealRef = useRef(revealed);
  const started = useRef(false);

  useEffect(() => {
    revealRef.current = revealed;
  }, [revealed]);

  const [faceSource, maskSource] = useTexture([
    "/character/hero-character-face.webp",
    "/character/hero-mask-layer.webp",
  ]);
  const faceTexture = useMemo(() => configureTexture(faceSource), [faceSource]);
  const maskTexture = useMemo(() => configureTexture(maskSource), [maskSource]);
  useEffect(() => () => faceTexture.dispose(), [faceTexture]);
  useEffect(() => () => maskTexture.dispose(), [maskTexture]);

  const shadowTex = useMemo(() => makeShadowTexture(), []);
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  // Square artwork, contained in the stage and anchored to its bottom edge.
  const plane = Math.min(viewport.height * 0.985, viewport.width * 0.985);
  const baseY = -viewport.height / 2 + plane / 2;
  const headY = baseY + plane * 0.165;
  const ringR = plane * 0.3;

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    onReady();
  }, [onReady]);

  useFrame((state, delta) => {
    if (
      !figure.current ||
      !halo.current ||
      !dots.current ||
      !maskGroup.current ||
      !maskMaterial.current
    ) {
      return;
    }
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const p = pointerRef.current ?? { x: 0, y: 0 };
    const scroll = THREE.MathUtils.clamp(scrollRef.current ?? 0, 0, 1);
    const k = 1 - Math.pow(0.002, dt);

    // Mask lift: 0 = seated on the face, 1 = lifted off and faded.
    const targetLift = revealRef.current ? 1 : 0;
    lift.current += (targetLift - lift.current) * (1 - Math.pow(0.0035, dt));
    const l = lift.current;
    const eased = l * l * (3 - 2 * l);

    // Figure: pointer tilt + idle float + reveal energy + scroll lean.
    const energy = 1 + eased * 0.5;
    const targetRY = p.x * 0.24 * energy + Math.sin(t * 0.42) * 0.028 + scroll * 0.16;
    const targetRX =
      -p.y * 0.085 * energy + Math.sin(t * 0.58) * 0.012 + scroll * 0.07 - eased * 0.035;
    figure.current.rotation.y += (targetRY - figure.current.rotation.y) * k;
    figure.current.rotation.x += (targetRX - figure.current.rotation.x) * k;

    const targetX = p.x * plane * 0.016;
    const targetY = baseY + Math.sin(t * 1.02) * plane * 0.006 + p.y * plane * 0.01;
    figure.current.position.x += (targetX - figure.current.position.x) * k;
    figure.current.position.y += (targetY - figure.current.position.y) * k;

    // The mask peels off up and to the right, tilting as it goes.
    maskGroup.current.position.set(
      eased * plane * 0.095,
      eased * plane * 0.215,
      2 + eased * plane * 0.04,
    );
    maskGroup.current.rotation.set(-eased * 0.22, eased * 0.34, -eased * 0.3);
    const fade = 1 - THREE.MathUtils.smoothstep(eased, 0.28, 0.9);
    maskMaterial.current.opacity = fade;
    maskGroup.current.visible = fade > 0.01;

    // Halo: scroll expands it and accelerates the orbiting dots.
    halo.current.position.x = -plane * 0.012 - p.x * plane * 0.014 * energy;
    halo.current.position.y =
      headY +
      Math.sin(t * 0.8 + 1.2) * plane * 0.004 +
      p.y * plane * 0.01 +
      scroll * plane * 0.04;
    halo.current.scale.setScalar(1 + scroll * 0.55 + eased * 0.05);
    dots.current.rotation.z = t * (0.22 + eased * 0.4) + scroll * 3.4;
  });

  return (
    <group>
      {/* ground shadow */}
      <mesh
        position={[0, -viewport.height / 2 + plane * 0.03, -260]}
        scale={[plane * 0.66, plane * 0.062, 1]}
      >
        <planeGeometry />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* orbital halo behind the figure */}
      <group ref={halo} position={[0, headY, -160]} rotation={[0.58, -0.12, 0.1]}>
        <mesh>
          <ringGeometry args={[ringR - 1.7, ringR, 128]} />
          <meshBasicMaterial
            color={BRAND}
            transparent
            opacity={0.9}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[0, 0, 0.8]}>
          <ringGeometry args={[ringR * 0.72 - 1.1, ringR * 0.72, 128, 1, 0, Math.PI * 0.34]} />
          <meshBasicMaterial
            color="#0d0e11"
            transparent
            opacity={0.32}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <group ref={dots}>
          <mesh position={[ringR, 0, 2]}>
            <circleGeometry args={[5.4, 24]} />
            <meshBasicMaterial color={BRAND} depthWrite={false} />
          </mesh>
          <mesh position={[0, -ringR, 2]}>
            <circleGeometry args={[3.4, 24]} />
            <meshBasicMaterial color="#0d0e11" depthWrite={false} />
          </mesh>
          <mesh position={[-ringR * 0.72, ringR * 0.69, 2]}>
            <circleGeometry args={[2.4, 20]} />
            <meshBasicMaterial color={BRAND} depthWrite={false} />
          </mesh>
        </group>
      </group>

      {/* the character: face layer underneath, mask layer in front */}
      <group ref={figure} position={[0, baseY, 0]}>
        <mesh renderOrder={1}>
          <planeGeometry args={[plane, plane]} />
          <meshBasicMaterial
            map={faceTexture}
            transparent
            alphaTest={0.01}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
        <group ref={maskGroup} position={[0, 0, 2]}>
          <mesh renderOrder={2}>
            <planeGeometry args={[plane, plane]} />
            <meshBasicMaterial
              ref={maskMaterial}
              map={maskTexture}
              transparent
              opacity={1}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroStage({
  pointerRef,
  scrollRef,
  revealed,
  onReady,
  className,
}: {
  pointerRef: RefObject<PointerState>;
  scrollRef: RefObject<number>;
  revealed: boolean;
  onReady?: () => void;
  className?: string;
}) {
  const [ready, setReady] = useState(false);
  // This component is only loaded on the client (next/dynamic with ssr: false),
  // so browser capabilities can be read during the initial render.
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [canRender] = useState(() => supportsWebGL());

  const handleReady = useCallback(() => {
    setReady(true);
    // let the canvas finish fading in before the poster underneath is removed
    window.setTimeout(() => onReady?.(), 560);
  }, [onReady]);

  if (!canRender || reduce) return null;

  return (
    <div
      className={className}
      style={{ opacity: ready ? 1 : 0, transition: "opacity 600ms ease" }}
      aria-hidden="true"
    >
      <Canvas
        orthographic
        camera={{ position: [0, 0, 600], zoom: 1, near: 0.1, far: 2400 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}
      >
        <Suspense fallback={null}>
          <CharacterRig
            pointerRef={pointerRef}
            scrollRef={scrollRef}
            revealed={revealed}
            onReady={handleReady}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
