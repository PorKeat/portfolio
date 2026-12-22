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

function makeHaloTexture() {
  const logical = 1024;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = logical * scale;
  canvas.height = logical * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  const cx = 512;
  const cy = 512;
  const R = 356;

  // Warm ember bloom sitting behind the portrait.
  const bloom = ctx.createRadialGradient(cx, cy + 34, 0, cx, cy + 34, 500);
  bloom.addColorStop(0, "rgba(255,74,28,0.16)");
  bloom.addColorStop(0.4, "rgba(255,104,54,0.08)");
  bloom.addColorStop(0.7, "rgba(255,140,90,0.028)");
  bloom.addColorStop(1, "rgba(255,140,90,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, logical, logical);

  // Dotted inner orbit with occasional brighter "stars".
  const dotCount = 58;
  for (let i = 0; i < dotCount; i++) {
    const a = (i / dotCount) * Math.PI * 2 + 0.16;
    const star = i % 9 === 4;
    const r = R * 0.82;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, star ? 2.1 : 1.1, 0, Math.PI * 2);
    ctx.fillStyle = star ? "rgba(255,74,28,0.8)" : "rgba(255,74,28,0.34)";
    ctx.fill();
  }

  const smooth = (e0: number, e1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const strokeArc = (
    startDeg: number,
    endDeg: number,
    radiusScale: number,
    width: number,
    peakAlpha: number,
    steps: number,
  ) => {
    ctx.lineCap = "round";
    ctx.lineWidth = width;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const tMid = (t0 + t1) / 2;
      const alpha = peakAlpha * smooth(0, 0.1, tMid) * (1 - smooth(0.9, 1, tMid));
      if (alpha < 0.01) continue;
      const a0 = ((startDeg + t0 * (endDeg - startDeg)) * Math.PI) / 180;
      const a1 = ((startDeg + t1 * (endDeg - startDeg)) * Math.PI) / 180;
      const r = R * radiusScale;
      ctx.strokeStyle = `rgba(255,74,28,${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
      ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
      ctx.stroke();
    }
  };

  // Main orbit: tapered vermilion sweep with a quiet gap at the shoulders.
  strokeArc(121, 425, 1, 2.7, 0.95, 230);
  // Fine outer accent arc over the upper-left shoulder.
  strokeArc(196, 258, 1.08, 1.3, 0.58, 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function makeEmberTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,74,28,0.5)");
  g.addColorStop(0.35, "rgba(255,74,28,0.2)");
  g.addColorStop(1, "rgba(255,74,28,0)");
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
    "/character/hero-mask.webp",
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

  const haloTexture = useMemo(() => makeHaloTexture(), []);
  const emberTexture = useMemo(() => makeEmberTexture(), []);
  useEffect(
    () => () => {
      haloTexture.dispose();
      emberTexture.dispose();
    },
    [haloTexture, emberTexture],
  );

  // Square artwork, contained in the stage and anchored to its bottom edge.
  const plane = Math.min(viewport.height * 0.985, viewport.width * 0.985);
  const baseY = -viewport.height / 2 + plane / 2;
  const headY = baseY + plane * 0.165;
  const ringR = plane * 0.3;
  const haloPlane = ringR * (1024 / 356);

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

      {/* ember-glow orbital halo behind the figure */}
      <group ref={halo} position={[0, headY, -160]} rotation={[0.52, -0.1, 0.08]}>
        <mesh>
          <planeGeometry args={[haloPlane, haloPlane]} />
          <meshBasicMaterial
            map={haloTexture}
            transparent
            opacity={0.98}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <group ref={dots}>
          {/* ember marker + halo riding the main arc */}
          <mesh position={[ringR * Math.cos(0.32), ringR * Math.sin(0.32), 1.5]}>
            <circleGeometry args={[19, 24]} />
            <meshBasicMaterial
              map={emberTexture}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[ringR * Math.cos(0.32), ringR * Math.sin(0.32), 2]}>
            <circleGeometry args={[5.2, 24]} />
            <meshBasicMaterial color={BRAND} depthWrite={false} toneMapped={false} />
          </mesh>
          {/* ink satellite on the dotted inner orbit */}
          <mesh
            position={[
              Math.cos(2.92) * ringR * 0.82,
              Math.sin(2.92) * ringR * 0.82,
              2,
            ]}
          >
            <circleGeometry args={[3.1, 24]} />
            <meshBasicMaterial color="#0d0e11" depthWrite={false} />
          </mesh>
          {/* brand pixel-diamond on the outer orbit */}
          <mesh
            position={[
              Math.cos(-0.62) * ringR * 1.08,
              Math.sin(-0.62) * ringR * 1.08,
              2,
            ]}
            rotation={[0, 0, Math.PI / 4]}
          >
            <planeGeometry args={[6.4, 6.4]} />
            <meshBasicMaterial color={BRAND} depthWrite={false} toneMapped={false} />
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
