
"use client";

import { useEffect, useRef } from "react";

const CONFIG = {
  pixelRatio: 1.25,
  cloudSpeed: 0.045,
  cloudScale: 2.5,
  cloudContrast: 1.2,
  rippleStrength: 0.009,
  rippleDuration: 1.7,
  maxRipples: 8,
};

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform float uCloudSpeed;
uniform float uCloudScale;
uniform float uCloudContrast;
uniform float uRippleStrength;
uniform vec3 uRipples[8];

float hash(vec2 p) {
  return fract(
    sin(dot(p, vec2(127.1, 311.7))) * 43758.5453
  );
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);

  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(
      hash(i),
      hash(i + vec2(1.0, 0.0)),
      u.x
    ),
    mix(
      hash(i + vec2(0.0, 1.0)),
      hash(i + vec2(1.0, 1.0)),
      u.x
    ),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;

  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p = p * 2.03 + vec2(5.2, 1.3);
    amplitude *= 0.5;
  }

  return value;
}

float smoke(vec2 p, float t) {
  vec2 flow = vec2(
    fbm(p * 0.8 + vec2(t, -t * 0.4)),
    fbm(p * 0.8 + vec2(-t * 0.5, t))
  );

  p += (flow - 0.5) * 1.15;

  return fbm(p);
}

void main() {
  vec2 uv = vUv;

  vec2 normal = vec2(0.0);

  // Small local cursor ripples.
  for (int i = 0; i < 8; i++) {
    vec3 ripple = uRipples[i];

    float age = ripple.z;

    if (age >= 0.0 && age < 1.7) {
      vec2 delta = uv - ripple.xy;
      delta.x *= uResolution.x / uResolution.y;

      float distanceToPointer = length(delta);
      float radius = age * 0.24;

      float wave = exp(
        -pow(
          (distanceToPointer - radius) * 48.0,
          2.0
        )
      );

      float fade = pow(1.0 - age / 1.7, 2.0);

      normal += normalize(delta + 0.00001)
        * wave * fade;
    }
  }

  uv += normal * uRippleStrength;
  uv = clamp(uv, 0.0, 1.0);

  float aspect = uResolution.x / uResolution.y;

  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * uCloudSpeed;

  // Slow drifting, domain-warped clouds.
  float cloudA = smoke(
    p * uCloudScale + vec2(t * 0.75, -t * 0.3),
    t
  );

  float cloudB = smoke(
    p * uCloudScale * 1.6
      + vec2(-t * 0.5, t * 0.7),
    -t
  );

  float cloud = mix(cloudA, cloudB, 0.38);

  cloud = clamp(
    (cloud - 0.39) * uCloudContrast * 2.1,
    0.0,
    1.0
  );

  // Teal clouds concentrated top-right.
  vec2 topCenter = vec2(aspect * 0.83, 0.89);
  vec2 topDelta = (p - topCenter)
    / vec2(aspect * 0.82, 0.70);

  float topMask = 1.0 -
    smoothstep(0.30, 1.05, length(topDelta));

  // Second smoke bank at bottom-left.
  vec2 bottomCenter = vec2(aspect * 0.12, 0.12);
  vec2 bottomDelta = (p - bottomCenter)
    / vec2(aspect * 0.80, 0.65);

  float bottomMask = 1.0 -
    smoothstep(0.25, 1.04, length(bottomDelta));

  // Additional flowing smoke across the middle.
  float middleMask =
    1.0 -
    smoothstep(
      0.0,
      0.55,
      abs(
        uv.y - 0.49 -
        sin(uv.x * 5.0 + t) * 0.13
      )
    );

  float density = cloud * max(
    max(topMask, bottomMask),
    middleMask * 0.30
  );

  vec3 dark = vec3(0.0196, 0.0431, 0.0509);
  vec3 deepTeal = vec3(0.023, 0.16, 0.18);
  vec3 teal = vec3(0.055, 0.43, 0.44);
  vec3 rose = vec3(0.48, 0.25, 0.34);

  vec3 color = mix(
    dark,
    deepTeal,
    smoothstep(0.04, 0.36, density)
  );

  color = mix(
    color,
    teal,
    smoothstep(0.28, 0.80, density) * 0.52
  );

  // Very subtle mauve at lower right.
  float roseMask = exp(
    -length(
      (uv - vec2(0.83, 0.13))
        / vec2(0.36, 0.33)
    ) * 2.3
  );

  color = mix(
    color,
    rose,
    roseMask * cloudB * 0.17
  );

  // Subtle water lighting on cursor rings.
  color += length(normal) * 0.025;

  // Fine grain prevents flat-looking gradients.
  float grain = hash(
    gl_FragCoord.xy + vec2(uTime * 0.2)
  ) - 0.5;

  color += grain * 0.012;

  gl_FragColor = vec4(color, 1.0);
}
`;

type RipplePoint = {
  x: number;
  y: number;
  time: number;
};

export default function AboutCloudBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (reducedMotion.matches) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });

    if (!gl) return;

    function compileShader(
      type: number,
      source: string
    ): WebGLShader | null {
      if (!gl) return null;

      const shader = gl.createShader(type);
      if (!shader) return null;

      gl.shaderSource(shader, source);
      gl.compileShader(shader);

      if (!gl.getShaderParameter(
        shader,
        gl.COMPILE_STATUS
      )) {
        gl.deleteShader(shader);
        return null;
      }

      return shader;
    }

    const vertex = compileShader(
      gl.VERTEX_SHADER,
      VERTEX_SHADER
    );

    const fragment = compileShader(
      gl.FRAGMENT_SHADER,
      FRAGMENT_SHADER
    );

    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return;
    }

    const program = gl.createProgram();

    if (!program) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(
      program,
      gl.LINK_STATUS
    )) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();

    if (!buffer) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1,
         1, -1,
        -1,  1,
         1,  1,
      ]),
      gl.STATIC_DRAW
    );

    gl.useProgram(program);

    const attribute = gl.getAttribLocation(
      program,
      "position"
    );

    gl.enableVertexAttribArray(attribute);

    gl.vertexAttribPointer(
      attribute,
      2,
      gl.FLOAT,
      false,
      0,
      0
    );

    const uniform = (name: string) =>
      gl.getUniformLocation(program, name);

    const uResolution = uniform("uResolution");
    const uTime = uniform("uTime");
    const uCloudSpeed = uniform("uCloudSpeed");
    const uCloudScale = uniform("uCloudScale");
    const uCloudContrast = uniform("uCloudContrast");
    const uRippleStrength = uniform("uRippleStrength");
    const uRipples = uniform("uRipples[0]");

    gl.uniform1f(
      uCloudSpeed,
      CONFIG.cloudSpeed
    );

    gl.uniform1f(
      uCloudScale,
      CONFIG.cloudScale
    );

    gl.uniform1f(
      uCloudContrast,
      CONFIG.cloudContrast
    );

    gl.uniform1f(
      uRippleStrength,
      CONFIG.rippleStrength
    );

    const points: RipplePoint[] = [];

    const startedAt = performance.now();
    let frame = 0;
    let disposed = false;
    let lastPoint = 0;

    const resize = () => {
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        CONFIG.pixelRatio
      );

      canvas.width = Math.max(
        1,
        Math.round(window.innerWidth * ratio)
      );

      canvas.height = Math.max(
        1,
        Math.round(window.innerHeight * ratio)
      );

      gl.viewport(
        0,
        0,
        canvas.width,
        canvas.height
      );

      gl.uniform2f(
        uResolution,
        canvas.width,
        canvas.height
      );
    };

    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" &&
          event.buttons === 0) {
        return;
      }

      const now = performance.now();

      if (now - lastPoint < 45) return;
      lastPoint = now;

      points.push({
        x: event.clientX / window.innerWidth,
        y: 1 - event.clientY / window.innerHeight,
        time: now,
      });

      if (points.length > CONFIG.maxRipples) {
        points.shift();
      }
    };

    const render = (now: number) => {
      if (disposed) return;

      if (!document.hidden) {
        const rippleData = new Float32Array(24);
        rippleData.fill(-1);

        points.forEach((point, index) => {
          rippleData[index * 3] = point.x;
          rippleData[index * 3 + 1] = point.y;
          rippleData[index * 3 + 2] =
            (now - point.time) / 1000;
        });

        gl.uniform1f(
          uTime,
          (now - startedAt) / 1000
        );

        gl.uniform3fv(uRipples, rippleData);

        gl.drawArrays(
          gl.TRIANGLE_STRIP,
          0,
          4
        );
      }

      frame = requestAnimationFrame(render);
    };

    const visibilityChanged = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        frame = requestAnimationFrame(render);
      }
    };

    const contextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
    };

    window.addEventListener("resize", resize);
    window.addEventListener(
      "pointermove",
      pointerMove,
      { passive: true }
    );

    document.addEventListener(
      "visibilitychange",
      visibilityChanged
    );

    canvas.addEventListener(
      "webglcontextlost",
      contextLost
    );

    resize();
    frame = requestAnimationFrame(render);

    canvas.style.opacity = "1";

    return () => {
      disposed = true;

      cancelAnimationFrame(frame);

      window.removeEventListener(
        "resize",
        resize
      );

      window.removeEventListener(
        "pointermove",
        pointerMove
      );

      document.removeEventListener(
        "visibilitychange",
        visibilityChanged
      );

      canvas.removeEventListener(
        "webglcontextlost",
        contextLost
      );

      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return (
    <div
      className="hz-about-cloud-layer"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="hz-about-cloud-canvas"
      />
    </div>
  );
}
