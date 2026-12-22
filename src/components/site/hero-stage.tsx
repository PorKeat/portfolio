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

/** Mask layer is sampled raw inside the dissolve shader (no sRGB decode) so the
 *  shader's direct output matches the colour pipeline of the face plane. */
function configureRawTexture(source: THREE.Texture) {
  const texture = source.clone();
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

const MASK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Pixel-dissolve: the mask breaks into square cells that shrink, drift upward
// and burn vermilion at their edges before vanishing. At uProgress = 0 the
// output is the untouched mask texture.
const MASK_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uProgress;
  uniform float uCells;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    vec2 uv = vUv;

    // pixel grid
    vec2 grid = uv * uCells;
    vec2 id = floor(grid);
    vec2 f = fract(grid);

    // per-cell timing: a diagonal sweep plus randomness so pixels pop out organically
    float rnd = hash21(id);
    float sweep = clamp((uv.x + (1.0 - uv.y)) * 0.5, 0.0, 1.0); // top-left to bottom-right
    float order = clamp(mix(sweep, rnd, 0.62), 0.0, 1.0);
    float win = 0.3;
    float local = clamp((p * (1.0 + win) - order * 0.98) / win, 0.0, 1.0);

    // block coordinates: shrink toward the cell centre and drift up/outward
    vec2 rnd2 = vec2(hash21(id + 17.3), hash21(id + 71.9));
    vec2 centre = (id + 0.5) / uCells;
    vec4 cellTex = texture2D(uMap, centre);
    float cellMask = step(0.08, cellTex.a); // only cells that belong to the mask
    vec2 c = (f - 0.5) / max(1.0 - local * 0.88, 0.05);
    vec2 drift = (vec2((rnd2.x - 0.5) * 0.12, 0.05 + rnd2.y * 0.09)) * local;
    vec2 blockUv = centre + c / uCells + drift;

    // crisp at rest, pixel-sampled while the cell dissolves
    float morph = smoothstep(0.0, 0.22, local);
    vec2 sampleUv = mix(uv, blockUv, morph);
    float inBounds =
      step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
      step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);

    vec4 tex = texture2D(uMap, clamp(sampleUv, 0.0, 1.0));

    float fade = 1.0 - smoothstep(0.62, 1.0, local);
    float alpha = tex.a * fade * inBounds;

    // burning vermilion fringe on cells about to disappear
    float fringe = smoothstep(0.0, 0.3, local) * (1.0 - smoothstep(0.48, 0.92, local));
    vec3 col = mix(tex.rgb, uAccent, fringe * 0.92);
    col += uAccent * fringe * 0.22 * tex.a;

    // a few mask cells linger as solid accent embers while they fade
    float ember = cellMask * step(0.66, rnd2.x) * smoothstep(0.28, 0.56, local) * (1.0 - smoothstep(0.72, 0.98, local));
    col = mix(col, uAccent, ember);
    alpha = max(alpha, ember * 0.95 * inBounds * fade);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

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
  const maskMaterial = useRef<THREE.ShaderMaterial>(null);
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
  const maskTexture = useMemo(() => configureRawTexture(maskSource), [maskSource]);
  useEffect(() => () => faceTexture.dispose(), [faceTexture]);
  useEffect(() => () => maskTexture.dispose(), [maskTexture]);

  const maskUniforms = useMemo(
    () => ({
      uMap: { value: maskTexture },
      uProgress: { value: 0 },
      // raw sRGB components of #ff4a1c (shader writes display-referred colour)
      uAccent: { value: new THREE.Vector3(1.0, 0.2902, 0.1098) },
      uCells: { value: 72 },
    }),
    [maskTexture],
  );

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
    lift.current += (targetLift - lift.current) * (1 - Math.pow(0.018, dt));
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

    // The mask pixel-dissolves in place (MASK_FRAGMENT); the face plane sits
    // underneath, so every cell that vanishes reveals skin.
    maskGroup.current.position.set(0, 0, 2);
    maskGroup.current.rotation.set(0, 0, 0);
    maskMaterial.current.uniforms.uProgress.value = eased;
    maskGroup.current.visible = eased < 0.996;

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
            <shaderMaterial
              ref={maskMaterial}
              uniforms={maskUniforms}
              vertexShader={MASK_VERTEX}
              fragmentShader={MASK_FRAGMENT}
              transparent
              depthWrite={false}
              toneMapped={false}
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
