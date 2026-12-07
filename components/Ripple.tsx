
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

export const INK_CONFIG = {
  // Color palette: dark-teal preset
  inkColorLight: "#0b6f73",
  inkColorDark: "#06282c",
  inkColorMid: "#0d4a50",
  background: "#050b0d",

  // Ink appearance
  edgeRoughness: 0.095,
  cloudSize: 1,
  grain: 0.018,
  driftSpeed: 0.017,

  // Cursor water
  damping: 0.975,
  dropRadius: 0.01,
  dropStrength: 0.018,
  refractionStrength: 0.035,

  // Rendering
  simResolution: 512,
  maxDpr: 1.5,
  maxRenderDimension: 1800,

  // If /images/ink-bg.webp exists, use it.
  textureUrl: "/images/ink-bg.webp",
};

type Drop = {
  x: number;
  y: number;
  strength: number;
};

type BloomDetail = {
  top?: number;
  bottom?: number;
};

const MAX_DROPS = 8;

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const packFunctions = `
  vec2 packHeight(float height) {
    float value = clamp(
      0.5 + height * 0.25,
      0.0,
      0.99999
    );

    return vec2(
      floor(value * 255.0) / 255.0,
      fract(value * 255.0)
    );
  }

  float unpackHeight(vec2 value) {
    return (
      value.x + value.y / 255.0 - 0.5
    ) * 4.0;
  }

  float heightAt(sampler2D tex, vec2 uv) {
    return unpackHeight(
      texture2D(
        tex,
        clamp(uv, vec2(0.001), vec2(0.999))
      ).rg
    );
  }
`;

const simulationShader = `
  varying vec2 vUv;

  uniform sampler2D uState;
  uniform vec2 uTexel;
  uniform vec3 uDrops[${MAX_DROPS}];

  uniform float uDropCount;
  uniform float uDamping;
  uniform float uDropRadius;
  uniform float uAspect;

  ${packFunctions}

  void main() {
    vec4 state = texture2D(uState, vUv);

    float previous = unpackHeight(state.ba);

    float leftH = heightAt(
      uState,
      vUv - vec2(uTexel.x, 0.0)
    );

    float rightH = heightAt(
      uState,
      vUv + vec2(uTexel.x, 0.0)
    );

    float bottomH = heightAt(
      uState,
      vUv - vec2(0.0, uTexel.y)
    );

    float topH = heightAt(
      uState,
      vUv + vec2(0.0, uTexel.y)
    );

    float nextH = (
      0.5 * (
        leftH + rightH + bottomH + topH
      ) - previous
    ) * uDamping;

    for (int i = 0; i < ${MAX_DROPS}; i++) {
      if (float(i) >= uDropCount) {
        break;
      }

      vec2 delta = (
        vUv - uDrops[i].xy
      ) * vec2(uAspect, 1.0);

      float distanceSq = dot(delta, delta);

      float impulse = exp(
        -distanceSq /
        (2.0 * uDropRadius * uDropRadius)
      );

      nextH += uDrops[i].z * impulse;
    }

    nextH = clamp(nextH, -0.8, 0.8);

    gl_FragColor = vec4(
      packHeight(nextH),
      state.rg
    );
  }
`;

const inkShader = `
  varying vec2 vUv;

  uniform sampler2D uState;
  uniform sampler2D uInkTexture;

  uniform float uHasTexture;
  uniform float uTime;
  uniform float uDebug;

  uniform float uBloomTop;
  uniform float uBloomBottom;

  uniform float uEdgeRoughness;
  uniform float uCloudSize;
  uniform float uGrain;
  uniform float uDriftSpeed;
  uniform float uRefraction;

  uniform vec2 uTexel;
  uniform vec2 uCover;
  uniform vec2 uResolution;
  uniform vec2 uPointer;

  uniform float uPointerEnergy;

  uniform vec3 uBackground;
  uniform vec3 uLight;
  uniform vec3 uMid;
  uniform vec3 uDark;

  ${packFunctions}

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);

    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        hash21(i),
        hash21(i + vec2(1.0, 0.0)),
        u.x
      ),
      mix(
        hash21(i + vec2(0.0, 1.0)),
        hash21(i + vec2(1.0, 1.0)),
        u.x
      ),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 4; i++) {
      value += noise2(p) * amplitude;
      p = p * 2.03 + vec2(17.7, 9.2);
      amplitude *= 0.5;
    }

    return value;
  }

  float inkCloud(
    vec2 uv,
    vec2 center,
    vec2 radius,
    float t,
    float seed
  ) {
    // Two slowly moving noise layers.
    vec2 p = uv * 3.6;

    vec2 flowA = vec2(
      fbm(p + vec2(seed, t)),
      fbm(p + vec2(t * 0.63, seed + 5.0))
    );

    vec2 flowB = vec2(
      fbm(p * 2.0 + flowA * 2.2 + seed),
      fbm(p * 1.8 - flowA + seed + 9.0)
    );

    vec2 warp = (
      flowA - 0.5
    ) * 0.12;

    warp += (
      flowB - 0.5
    ) * 0.055;

    vec2 q = (
      uv - center + warp
    ) / radius;

    float distanceField = length(q);

    // Crunchy, ragged watercolor edge.
    float coarse = fbm(
      uv * 11.0 +
      vec2(seed, t * 0.6)
    );

    float fine = noise2(
      uv * 87.0 +
      vec2(t * 0.6, seed)
    );

    float edgeNoise =
      (coarse - 0.5) * uEdgeRoughness * 2.0 +
      (fine - 0.5) * uEdgeRoughness * 0.28;

    float shape = distanceField + edgeNoise;

    // Narrow feather band keeps edge organic.
    float density = 1.0 - smoothstep(
      0.91,
      1.045,
      shape
    );

    // Tonal complexity inside the cloud.
    float innerNoise = fbm(
      uv * 6.0 +
      flowB * 1.3 +
      vec2(t * 0.4, -t * 0.28)
    );

    density *= mix(
      0.75,
      1.0,
      smoothstep(0.2, 0.75, innerNoise)
    );

    return clamp(density, 0.0, 1.0);
  }

  float bloomMask(
    vec2 uv,
    vec2 origin,
    float progress
  ) {
    // The radial edge feathers as it grows.
    float distanceField = length(
      (uv - origin) * vec2(1.0, 1.1)
    );

    float radius = progress * 1.65;

    return 1.0 - smoothstep(
      radius - 0.12,
      radius,
      distanceField
    );
  }

  void main() {
    float height = heightAt(uState, vUv);

    if (uDebug > 0.5) {
      gl_FragColor = vec4(
        vec3(
          clamp(
            0.5 + height * 8.0,
            0.0,
            1.0
          )
        ),
        1.0
      );

      return;
    }


    vec2 gradient = vec2(
      heightAt(
        uState,
        vUv + vec2(uTexel.x, 0.0)
      ) -
      heightAt(
        uState,
        vUv - vec2(uTexel.x, 0.0)
      ),
    
      heightAt(
        uState,
        vUv + vec2(0.0, uTexel.y)
      ) -
      heightAt(
        uState,
        vUv - vec2(0.0, uTexel.y)
      )
    );
    
    // Small cursor-local water rings.
    // Effect stays within roughly 150px.
    vec2 deltaPx = (
      vUv - uPointer
    ) * uResolution;
    
    float cursorDistance = length(deltaPx);
    
    float localFalloff =
      1.0 - smoothstep(
        30.0,
        150.0,
        cursorDistance
      );
    
    float localWave = sin(
      cursorDistance * 0.16 -
      uTime * 18.0
    );
    
    vec2 radialDirection = normalize(
      deltaPx + vec2(0.0001)
    );
    
    // Existing height-field water simulation.
    vec2 waterDistortion = clamp(
      gradient * uRefraction * 14.0,
      vec2(-0.006),
      vec2(0.006)
    );
    
    // Tiny moving rings around the pointer.
    vec2 cursorDistortion =
      radialDirection *
      localWave *
      localFalloff *
      uPointerEnergy *
      0.0015;
    
    // Distort ink/clouds only.
    vec2 uv = clamp(
      vUv +
      waterDistortion +
      cursorDistortion,
      vec2(0.001),
      vec2(0.999)
    );


    float t = uTime * uDriftSpeed;

    // Top-right ink mass.
    float upper = inkCloud(
      uv,
      vec2(0.84, 1.13),
      vec2(0.59, 0.57) * uCloudSize,
      t,
      2.1
    );

    // Bottom-left ink mass.
    float lower = inkCloud(
      uv,
      vec2(0.19, -0.19),
      vec2(0.69, 0.68) * uCloudSize,
      -t * 0.72,
      6.3
    );

    upper *= bloomMask(
      uv,
      vec2(1.0, 1.0),
      uBloomTop
    );

    lower *= bloomMask(
      uv,
      vec2(0.0, 0.0),
      uBloomBottom
    );

    // Deep teal core, lighter irregular edges.
    float variation = fbm(
      uv * 8.0 +
      vec2(t * 0.4, -t * 0.25)
    );

    vec3 ink = mix(
      uLight,
      uMid,
      smoothstep(0.24, 0.78, variation)
    );

    ink = mix(
      ink,
      uDark,
      smoothstep(0.54, 0.96, max(upper, lower))
    );

    float inkAlpha = clamp(
      max(upper, lower),
      0.0,
      1.0
    );

    // Optional supplied ink artwork, with
    // wave distortion applied to its pixels.
    vec2 coverUv = clamp(
      (uv - 0.5) * uCover + 0.5,
      vec2(0.001),
      vec2(0.999)
    );

    vec3 textureColor = texture2D(
      uInkTexture,
      coverUv
    ).rgb;

    vec3 color = mix(
      uBackground,
      ink,
      inkAlpha
    );

    if (uHasTexture > 0.5) {
      // Texture is the base; bloom controls
      // when its ink masses become visible.
      float visibleInk = max(
        bloomMask(
          uv,
          vec2(1.0, 1.0),
          uBloomTop
        ),
        bloomMask(
          uv,
          vec2(0.0, 0.0),
          uBloomBottom
        )
      );

      color = mix(
        uBackground,
        textureColor,
        visibleInk
      );
    }

    // Local tiny droplet speckles.
    vec2 pointerDelta = (
      vUv - uPointer
    ) * uResolution;

    float pointerDistance = length(pointerDelta);

    float areaMask =
      1.0 - smoothstep(
        25.0,
        150.0,
        pointerDistance
      );

    float speckles = step(
      0.997,
      hash21(
        floor(
          vUv * uResolution * 0.72
        )
      )
    );

    color += vec3(0.04, 0.12, 0.12) *
      speckles *
      areaMask *
      uPointerEnergy;

    // Slight crest highlight.
    float slope = length(gradient);

    float rim = smoothstep(
      0.004,
      0.03,
      slope
    );

    color += vec3(0.18, 0.35, 0.35) *
      rim *
      0.045;

    // Subtle paper-like grain and dithering.
    float grain = hash21(
      gl_FragCoord.xy +
      vec2(fract(uTime * 0.08))
    ) - 0.5;

    color += grain * uGrain;

    gl_FragColor = vec4(
      clamp(color, 0.0, 1.0),
      1.0
    );

    #include <colorspace_fragment>
  }
`;

const clearShader = `
  void main() {
    gl_FragColor = vec4(
      0.4980392157,
      0.5,
      0.4980392157,
      0.5
    );
  }
`;

function hexToColor(hex: string) {
  return new THREE.Color(hex);
}

export default function Ripple() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.closest<HTMLElement>(
      ".hz-hero"
    );

    if (!canvas || !hero) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      hero.classList.add("hz-ink-static");
      return;
    }

    let disposed = false;
    let visible = true;
    let rafId = 0;
    let previousFrame = 0;
    let previousPointer: {
      x: number;
      y: number;
      time: number;
    } | null = null;

    let renderer: THREE.WebGLRenderer | null = null;
    let targetA: THREE.WebGLRenderTarget | null = null;
    let targetB: THREE.WebGLRenderTarget | null = null;
    let texture: THREE.Texture | null = null;

    let geometry: THREE.PlaneGeometry | null = null;

    let simulationMaterial: THREE.ShaderMaterial | null =
      null;

    let displayMaterial: THREE.ShaderMaterial | null =
      null;

    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null =
      null;

    const drops: Drop[] = [];

    const bloom = {
      top: 0,
      bottom: 0,
    };

    const pointer = {
      x: -10,
      y: -10,
      energy: 0,
    };

    const debug =
      process.env.NODE_ENV === "development" &&
      new URLSearchParams(
        window.location.search
      ).get("debug") === "1";

    let fpsTime = performance.now();
    let fpsFrames = 0;

    const camera = new THREE.OrthographicCamera(
      -1, 1, 1, -1, 0, 1
    );

    const simScene = new THREE.Scene();
    const displayScene = new THREE.Scene();

    const vectors = Array.from(
      { length: MAX_DROPS },
      () => new THREE.Vector3(-10, -10, 0)
    );

    const cleanup = () => {
      targetA?.dispose();
      targetB?.dispose();
      geometry?.dispose();
      texture?.dispose();
      simulationMaterial?.dispose();
      displayMaterial?.dispose();
      renderer?.dispose();

      hero.classList.remove("hz-webgl-ready");
    };

    const addDrop = (
      x: number,
      y: number,
      strength: number
    ) => {
      drops.push({
        x,
        y,
        strength,
      });

      if (drops.length > 48) {
        drops.splice(0, drops.length - 48);
      }
    };

    const pointerMove = (event: PointerEvent) => {
      if (!visible || document.hidden) return;

      const rect = hero.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) / rect.width;

      const y =
        1 - (event.clientY - rect.top) / rect.height;

      const now = performance.now();

      pointer.x = x;
      pointer.y = y;
      pointer.energy = 1;

      if (previousPointer) {
        const dx =
          (x - previousPointer.x) * rect.width;

        const dy =
          (y - previousPointer.y) * rect.height;

        const distance = Math.hypot(dx, dy);

        const speed = distance / Math.max(
          8,
          now - previousPointer.time
        );

        const steps = Math.min(
          8,
          Math.max(1, Math.ceil(distance / 20))
        );

        for (let i = 1; i <= steps; i++) {
          const p = i / steps;

          addDrop(
            previousPointer.x +
              (x - previousPointer.x) * p,
            previousPointer.y +
              (y - previousPointer.y) * p,
            INK_CONFIG.dropStrength *
              Math.min(1, speed * 0.3 + 0.2) /
              Math.sqrt(steps)
          );
        }
      } else {
        addDrop(
          x,
          y,
          INK_CONFIG.dropStrength * 0.4
        );
      }

      previousPointer = { x, y, time: now };
    };

    const pointerEnd = () => {
      previousPointer = null;
        
      // Existing ripples fade naturally
      // instead of disappearing instantly.
    };

    const onBloom = (event: Event) => {
      const detail = (
        event as CustomEvent<BloomDetail>
      ).detail;

      if (typeof detail.top === "number") {
        bloom.top = detail.top;
      }

      if (typeof detail.bottom === "number") {
        bloom.bottom = detail.bottom;
      }
    };
    window.addEventListener(
      "hz-ink-bloom",
      onBloom
    );

    const onContextLost = (event: Event) => {
      event.preventDefault();
      visible = false;
      canvas.style.opacity = "0";
      hero.classList.remove("hz-webgl-ready");
    };

    const initialize = async () => {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        });

        renderer.outputColorSpace =
          THREE.SRGBColorSpace;

        const gl = renderer.getContext();

        const supportsHalfFloat =
          renderer.capabilities.isWebGL2
            ? !!gl.getExtension(
                "EXT_color_buffer_float"
              )
            : !!gl.getExtension(
                "EXT_color_buffer_half_float"
              );

        const targetType = supportsHalfFloat
          ? THREE.HalfFloatType
          : THREE.UnsignedByteType;

        const imageExists = await fetch(
          INK_CONFIG.textureUrl,
          { method: "HEAD" }
        )
          .then((response) => response.ok)
          .catch(() => false);

        if (imageExists) {
          texture =
            await new THREE.TextureLoader().loadAsync(
              INK_CONFIG.textureUrl
            );

          texture.colorSpace = THREE.SRGBColorSpace;
        }

        if (disposed) {
          cleanup();
          return;
        }

        geometry = new THREE.PlaneGeometry(2, 2);

        simulationMaterial = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader: simulationShader,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uState: { value: null },
            uTexel: {
              value: new THREE.Vector2(1, 1),
            },
            uDrops: { value: vectors },
            uDropCount: { value: 0 },
            uDamping: {
              value: INK_CONFIG.damping,
            },
            uDropRadius: {
              value: INK_CONFIG.dropRadius,
            },
            uAspect: { value: 1 },
          },
        });

        displayMaterial = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader: inkShader,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uState: { value: null },
            uInkTexture: { value: texture },
            uHasTexture: {
              value: texture ? 1 : 0,
            },
            uTime: { value: 0 },
            uDebug: {
              value: debug ? 1 : 0,
            },
            uBloomTop: { value: 0 },
            uBloomBottom: { value: 0 },
            uEdgeRoughness: {
              value: INK_CONFIG.edgeRoughness,
            },
            uCloudSize: {
              value: INK_CONFIG.cloudSize,
            },
            uGrain: {
              value: INK_CONFIG.grain,
            },
            uDriftSpeed: {
              value: INK_CONFIG.driftSpeed,
            },
            uRefraction: {
              value: INK_CONFIG.refractionStrength,
            },
            uBackground: {
              value: hexToColor(
                getComputedStyle(
                  hero.closest(".hz-site-frame") || hero
                ).getPropertyValue("--hz-bg").trim() ||
                  INK_CONFIG.background
              ),
            },
            uLight: {
              value: hexToColor(
                getComputedStyle(
                  hero.closest(".hz-site-frame") || hero
                ).getPropertyValue("--hz-ink-light").trim() ||
                  INK_CONFIG.inkColorLight
              ),
            },
            uMid: {
              value: hexToColor(
                getComputedStyle(
                  hero.closest(".hz-site-frame") || hero
                ).getPropertyValue("--hz-ink-mid").trim() ||
                  INK_CONFIG.inkColorMid
              ),
            },
            uDark: {
              value: hexToColor(
                getComputedStyle(
                  hero.closest(".hz-site-frame") || hero
                ).getPropertyValue("--hz-ink-dark").trim() ||
                  INK_CONFIG.inkColorDark
              ),
            },
            uTexel: {
              value: new THREE.Vector2(1, 1),
            },
            uCover: {
              value: new THREE.Vector2(1, 1),
            },
            uResolution: {
              value: new THREE.Vector2(1, 1),
            },
            uPointer: {
              value: new THREE.Vector2(-10, -10),
            },
            uPointerEnergy: {
              value: 0,
            },
          },
        });

        simScene.add(
          new THREE.Mesh(
            geometry,
            simulationMaterial
          )
        );

        displayScene.add(
          new THREE.Mesh(
            geometry,
            displayMaterial
          )
        );

        const makeTarget = (
          width: number,
          height: number
        ) =>
          new THREE.WebGLRenderTarget(
            width,
            height,
            {
              type: targetType,
              minFilter: THREE.NearestFilter,
              magFilter: THREE.NearestFilter,
              depthBuffer: false,
              stencilBuffer: false,
            }
          );

        const resize = () => {
          if (
            !renderer ||
            !simulationMaterial ||
            !displayMaterial ||
            !geometry
          ) return;

          const rect = hero.getBoundingClientRect();

          const width = Math.max(1, rect.width);
          const height = Math.max(1, rect.height);

          const dpr = Math.max(
            0.5,
            Math.min(
              window.devicePixelRatio || 1,
              INK_CONFIG.maxDpr,
              INK_CONFIG.maxRenderDimension /
                Math.max(width, height)
            )
          );

          renderer.setPixelRatio(dpr);
          renderer.setSize(width, height, false);

          displayMaterial.uniforms.uResolution.value.set(
            width,
            height
          );

          const simWidth = Math.max(
            64,
            Math.round(
              INK_CONFIG.simResolution *
                width / Math.max(width, height)
            )
          );

          const simHeight = Math.max(
            64,
            Math.round(
              INK_CONFIG.simResolution *
                height / Math.max(width, height)
            )
          );

          targetA?.dispose();
          targetB?.dispose();

          targetA = makeTarget(simWidth, simHeight);
          targetB = makeTarget(simWidth, simHeight);

          const neutral = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader: clearShader,
            depthTest: false,
            depthWrite: false,
          });

          const clearScene = new THREE.Scene();

          clearScene.add(
            new THREE.Mesh(geometry, neutral)
          );

          renderer.setRenderTarget(targetA);
          renderer.render(clearScene, camera);

          renderer.setRenderTarget(targetB);
          renderer.render(clearScene, camera);

          renderer.setRenderTarget(null);
          neutral.dispose();

          const texel = new THREE.Vector2(
            1 / simWidth,
            1 / simHeight
          );

          simulationMaterial.uniforms.uTexel.value.copy(
            texel
          );

          simulationMaterial.uniforms.uAspect.value =
            width / height;

          displayMaterial.uniforms.uTexel.value.copy(
            texel
          );

          if (texture?.image) {
            const image =
              texture.image as HTMLImageElement;

            const imageAspect =
              image.width / image.height;

            const viewAspect = width / height;

            displayMaterial.uniforms.uCover.value.set(
              viewAspect > imageAspect
                ? 1
                : viewAspect / imageAspect,
              viewAspect > imageAspect
                ? imageAspect / viewAspect
                : 1
            );
          }

          drops.length = 0;
        };

        resize();

        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(hero);

        intersectionObserver =
          new IntersectionObserver((entries) => {
            visible =
              entries[0]?.isIntersecting ?? false;
          });

        intersectionObserver.observe(hero);

        hero.addEventListener(
          "pointermove",
          pointerMove,
          { passive: true }
        );

        hero.addEventListener(
          "pointerdown",
          pointerMove,
          { passive: true }
        );

        hero.addEventListener(
          "pointerleave",
          pointerEnd
        );

        window.addEventListener(
          "pointerup",
          pointerEnd
        );
        
        canvas.addEventListener(
          "webglcontextlost",
          onContextLost
        );

        const tick = (now: number) => {
          if (
            disposed ||
            !renderer ||
            !targetA ||
            !targetB ||
            !simulationMaterial ||
            !displayMaterial
          ) return;

          rafId = requestAnimationFrame(tick);

          if (!visible || document.hidden) {
            previousFrame = now;
            return;
          }

          if (now - previousFrame < 15) return;

          previousFrame = now;

          const selected = drops.splice(
            0,
            MAX_DROPS
          );

          simulationMaterial.uniforms.uState.value =
            targetA.texture;

          simulationMaterial.uniforms.uDropCount.value =
            selected.length;

          selected.forEach((drop, index) => {
            vectors[index].set(
              drop.x,
              drop.y,
              drop.strength
            );
          });

          renderer.setRenderTarget(targetB);
          renderer.render(simScene, camera);

          const previous = targetA;
          targetA = targetB;
          targetB = previous;

          renderer.setRenderTarget(null);

          displayMaterial.uniforms.uState.value =
            targetA.texture;

          displayMaterial.uniforms.uTime.value =
            now * 0.001;

          displayMaterial.uniforms.uBloomTop.value =
            bloom.top;

          displayMaterial.uniforms.uBloomBottom.value =
            bloom.bottom;

          pointer.energy *= 0.94;

          displayMaterial.uniforms.uPointer.value.set(
            pointer.x,
            pointer.y
          );

          displayMaterial.uniforms.uPointerEnergy.value =
            pointer.energy;

          renderer.render(displayScene, camera);

          canvas.style.opacity = "1";
          hero.classList.add("hz-webgl-ready");

          if (debug) {
            fpsFrames++;

            if (now - fpsTime >= 3000) {
              console.info(
                `[Ink] ${(
                  fpsFrames * 1000 /
                  (now - fpsTime)
                ).toFixed(1)} FPS`
              );

              fpsTime = now;
              fpsFrames = 0;
            }
          }
        };

        rafId = requestAnimationFrame(tick);
      } catch (error) {
        canvas.style.opacity = "0";

        if (process.env.NODE_ENV === "development") {
          console.warn(
            "Ink WebGL fallback active:",
            error
          );
        }
      }
    };

    void initialize();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);

      hero.removeEventListener(
        "pointermove",
        pointerMove
      );

      hero.removeEventListener(
        "pointerdown",
        pointerMove
      );

      hero.removeEventListener(
        "pointerleave",
        pointerEnd
      );

      window.removeEventListener(
        "pointerup",
        pointerEnd
      );

      window.removeEventListener(
        "hz-ink-bloom",
        onBloom
      );

      canvas.removeEventListener(
        "webglcontextlost",
        onContextLost
      );

      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();

      gsap.killTweensOf(bloom);
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hz-ink-canvas"
    />
  );
}
