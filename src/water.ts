/**
 * Kestrel — interactive water surface.
 *
 * A single full-screen WebGL fragment shader draws a dark pool with slow
 * ambient swell, caustic light and two soft glows borrowed from the Kestrel
 * icon (folder blue and eye gold). Every pointer press adds a drop; each drop
 * is an analytic gravity–capillary wave packet whose gradient feeds the
 * surface normal, so the rings refract the scene underneath, throw chromatic
 * fringes on steep crests and catch specular glints along the way.
 *
 * No textures, no libraries, one draw call. When WebGL is unavailable the
 * canvas stays hidden and the CSS gradient background takes over.
 */

const MAX_DROPS = 8;

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uMotion;
uniform float uLight;
uniform vec4 uDrops[${MAX_DROPS}];

const float TAU = 6.28318530718;

float causticField(vec2 q, float t) {
  float a = sin(q.x * 5.2 + t * 0.30 + sin(q.y * 4.4 + t * 0.21) * 1.45);
  float b = sin(q.y * 6.1 - t * 0.25 + sin(q.x * 3.9 - t * 0.17) * 1.35);
  float c = sin((q.x + q.y) * 3.55 + t * 0.18 + 1.6);
  float d = sin((q.x - q.y) * 8.7 - t * 0.34 + sin(q.y * 5.1 + t * 0.11) * 1.1);
  float v = clamp(a * b * 0.6 + c * 0.35 + d * 0.22 + 0.5, 0.0, 1.0);
  return pow(v, 5.0) * 1.7 + pow(v, 2.0) * 0.12;
}

/* The scene *beneath* the surface. The refracted uv is passed in, so ripples
   bend every glow and caustic filament instead of only adding a line on top. */
vec3 scene(vec2 uv, float aspect) {
  vec3 darkBottom = vec3(0.005, 0.016, 0.042);
  vec3 darkMid    = vec3(0.015, 0.062, 0.118);
  vec3 darkTop    = vec3(0.020, 0.064, 0.132);

  vec3 lightBottom = vec3(0.72, 0.88, 0.965);
  vec3 lightMid    = vec3(0.44, 0.73, 0.93);
  vec3 lightTop    = vec3(0.62, 0.84, 0.975);

  vec3 bottom = mix(darkBottom, lightBottom, uLight);
  vec3 mid    = mix(darkMid,    lightMid,    uLight);
  vec3 top    = mix(darkTop,    lightTop,    uLight);

  float band = exp(-pow((uv.y - 0.45) / 0.36, 2.0));
  vec3 col = mix(bottom, top, smoothstep(0.0, 1.0, uv.y));
  col = mix(col, mid, band * 0.58);

  vec2 q = vec2(uv.x * aspect, uv.y);

  // Cool pool light, upper right.
  vec2 pool = vec2(0.76 * aspect, 0.72);
  float pd = length(q - pool);
  vec3 poolCol = mix(vec3(0.055, 0.27, 0.44), vec3(0.34, 0.66, 0.94), uLight);
  col += poolCol * (0.65 - 0.25 * uLight) * exp(-pd * pd * 2.3);

  // Warm kestrel-gold glow, lower left.
  vec2 gold = vec2(0.16 * aspect, 0.18);
  float gd = length(q - gold);
  vec3 goldCol = mix(vec3(0.42, 0.25, 0.075), vec3(0.98, 0.78, 0.42), uLight);
  col += goldCol * (0.46 - 0.1 * uLight) * exp(-gd * gd * 3.4);

  // A wide teal counter-glow keeps the middle from going flat.
  vec2 teal = vec2(0.46 * aspect, 0.52);
  float td = length(q - teal);
  vec3 tealCol = mix(vec3(0.03, 0.15, 0.22), vec3(0.34, 0.66, 0.86), uLight);
  col += tealCol * (0.24 - 0.08 * uLight) * exp(-td * td * 2.8);

  // Caustic filaments drifting across the bottom of the pool.
  float ct = uTime * uMotion;
  float ca = causticField(q * 1.15, ct);
  vec3 caCol = mix(vec3(0.20, 0.58, 0.86), vec3(0.42, 0.72, 0.96), uLight);
  float caMask = 0.30 + 0.55 * exp(-pd * pd * 1.8);
  col += caCol * ca * caMask * (0.42 - 0.1 * uLight);

  // Fine warm caustic flecks near the gold pool.
  float ca2 = causticField(q * 1.75 + vec2(4.2, 1.3), ct * 0.8 + 2.0);
  col += goldCol * ca2 * 0.10 * exp(-gd * gd * 2.2);

  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * uMotion;

  // ---- Ambient surface swell (analytic height gradient) --------------------
  vec2 d1 = normalize(vec2(1.0, 0.38));
  vec2 d2 = normalize(vec2(-0.46, 1.0));
  vec2 d3 = normalize(vec2(0.72, -0.78));
  vec2 d4 = normalize(vec2(-1.0, -0.28));
  vec2 d5 = normalize(vec2(0.22, -1.0));

  float ph1 = dot(p, d1) * 4.1 + t * 0.42;
  float ph2 = dot(p, d2) * 6.4 - t * 0.52 + 1.3;
  float ph3 = dot(p, d3) * 9.8 + t * 0.68 + 2.4;
  float ph4 = dot(p, d4) * 15.2 - t * 0.84 + 4.1;
  float ph5 = dot(p, d1) * 21.0 + dot(p, d2) * 8.5 + t * 1.05 + 0.7;

  vec2 grad = vec2(0.0);
  grad += d1 * (0.0115 * 4.1) * cos(ph1);
  grad += d2 * (0.0072 * 6.4) * cos(ph2);
  grad += d3 * (0.0040 * 9.8) * cos(ph3);
  grad += d4 * (0.0022 * 15.2) * cos(ph4);
  grad += (d1 * 21.0 + d2 * 8.5) * 0.00085 * cos(ph5);

  // Slow domain warp so the swell never looks like a grid of sines.
  vec2 warp = vec2(sin(p.y * 2.1 + t * 0.21), cos(p.x * 1.8 - t * 0.18));
  grad += warp * 0.010;

  // ---- Drop wave packets ---------------------------------------------------
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    vec4 drop = uDrops[i];
    float start = drop.z;
    float age = uTime - start;
    if (start < 0.0 || age < 0.0 || age > 11.0) continue;

    vec2 center = vec2(drop.x * aspect, drop.y);
    vec2 delta = p - center;
    float r = length(delta) + 0.0001;
    vec2 dir = delta / r;

    float speed = 0.285;
    float radius = age * speed;
    float wide = 0.026 + age * 0.0155;
    float decayT = exp(-age * 0.34);
    float decayR = 1.0 / (1.0 + r * 1.35);
    float amp = drop.w * decayT * decayR * 0.46;
    float fadeIn = smoothstep(0.0, 0.10, age);

    // Front packet — the dominant ring.
    float q1 = r - radius;
    float e1 = exp(-(q1 * q1) / (wide * wide));
    float k1 = 70.0;
    float a1 = k1 * q1;
    float h1 = e1 * sin(a1);
    float d1h = e1 * (-2.0 * q1 / (wide * wide)) * sin(a1) + e1 * k1 * cos(a1);

    // Trailing capillary packet, slower and tighter.
    float wide2 = wide * 0.74;
    float q2 = r - radius * 0.72;
    float e2 = exp(-(q2 * q2) / (wide2 * wide2));
    float k2 = 114.0;
    float a2 = k2 * q2 + 0.9;
    float h2 = e2 * sin(a2);
    float d2h = e2 * (-2.0 * q2 / (wide2 * wide2)) * sin(a2) + e2 * k2 * cos(a2);

    // Soft leading swell that reaches first and reads as the "displacement".
    float wide3 = wide * 1.6;
    float q3 = r - radius * 1.12;
    float e3 = exp(-(q3 * q3) / (wide3 * wide3));
    float k3 = 30.0;
    float a3 = k3 * q3;
    float h3 = e3 * sin(a3);
    float d3h = e3 * (-2.0 * q3 / (wide3 * wide3)) * sin(a3) + e3 * k3 * cos(a3);

    float base = h1 + 0.36 * h2 + 0.46 * h3;
    float deriv = d1h + 0.36 * d2h + 0.46 * d3h;
    // radial amplitude falloff derivative
    float dAmp = -1.35 / (1.0 + r * 1.35);

    grad += fadeIn * amp * (deriv + dAmp * base) * dir;
  }

  // ---- Normal & shading ----------------------------------------------------
  float bump = 0.0115;
  vec3 n = normalize(vec3(-grad.x * bump, -grad.y * bump, 1.0));

  // Refraction: sample the scene through the bent surface, with a little
  // chromatic dispersion on the steepest parts of a ripple.
  vec2 disp = vec2(n.x / aspect, n.y) * 0.085;
  vec3 col;
  col.r = scene(uv - disp * 0.90, aspect).r;
  col.g = scene(uv - disp * 1.00, aspect).g;
  col.b = scene(uv - disp * 1.10, aspect).b;

  // Fresnel veil.
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.2);
  vec3 sky = mix(vec3(0.08, 0.22, 0.38), vec3(0.90, 0.955, 1.0), uLight);
  col = mix(col, sky, clamp(fres * 0.9, 0.0, 0.65) * mix(0.55, 0.85, uLight));

  // Cool specular from the upper-right pool light.
  vec3 L1 = normalize(vec3(0.42, 0.58, 0.70));
  vec3 H1 = normalize(L1 + vec3(0.0, 0.0, 1.0));
  float ndh1 = max(dot(n, H1), 0.0);
  float tight = pow(ndh1, 260.0);
  float broad = pow(ndh1, 34.0);
  vec3 specCol = mix(vec3(0.55, 0.84, 1.0), vec3(1.0, 0.975, 0.91), 0.25 + 0.45 * uLight);
  col += specCol * (tight * 1.35 + broad * 0.085);

  // Warm rim glint from the kestrel-gold pool.
  vec3 L2 = normalize(vec3(-0.58, -0.42, 0.70));
  vec3 H2 = normalize(L2 + vec3(0.0, 0.0, 1.0));
  float ndh2 = max(dot(n, H2), 0.0);
  col += vec3(1.0, 0.78, 0.36) * pow(ndh2, 140.0) * (0.30 + 0.45 * (1.0 - uLight));

  // Soft sheen on the crests so rings read at every angle.
  col += mix(vec3(0.25, 0.58, 0.82), vec3(1.0, 1.0, 1.0), uLight) * pow(clamp(length(grad) * 0.42, 0.0, 1.0), 1.8) * 0.13;

  // Vignette + subtle blue-hour grading.
  vec2 vg = uv - 0.5;
  float vig = 1.0 - mix(0.62, 0.22, uLight) * smoothstep(0.18, 0.72, dot(vg, vg) * 2.0);
  col *= vig;
  col = pow(max(col, 0.0), vec3(0.96));

  // Dither away 8-bit banding on the smooth glows.
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (dither - 0.5) / 235.0;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface Drop {
  u: number;
  v: number;
  start: number;
  strength: number;
}

export interface WaterSurface {
  /** Add a ripple at viewport coordinates. */
  drop(clientX: number, clientY: number, strength?: number): void;
  /** Add a ripple at the centre of an element. */
  dropFromElement(el: Element, strength?: number): void;
  /** Toggle the surface on or off (the canvas fades in CSS). */
  setEnabled(on: boolean): void;
  /** Target the light or dark palette. */
  setLight(light: boolean): void;
  /** Freeze ambient motion and suppress drops (reduced-motion preference). */
  setReducedMotion(reduced: boolean): void;
  /** Trigger a gentle ripple in the hero when the page opens. */
  intro(): void;
  destroy(): void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[kestrel-water] shader compile failed:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createWater(canvas: HTMLCanvasElement): WaterSurface | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const glc = gl;
  const vs = compile(glc, glc.VERTEX_SHADER, VERT);
  const fs = compile(glc, glc.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = glc.createProgram();
  if (!program) return null;
  glc.attachShader(program, vs);
  glc.attachShader(program, fs);
  glc.linkProgram(program);
  if (!glc.getProgramParameter(program, glc.LINK_STATUS)) {
    console.warn('[kestrel-water] program link failed:', glc.getProgramInfoLog(program));
    return null;
  }
  glc.useProgram(program);

  const buffer = glc.createBuffer();
  glc.bindBuffer(glc.ARRAY_BUFFER, buffer);
  glc.bufferData(glc.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), glc.STATIC_DRAW);
  const aPos = glc.getAttribLocation(program, 'aPos');
  glc.enableVertexAttribArray(aPos);
  glc.vertexAttribPointer(aPos, 2, glc.FLOAT, false, 0, 0);

  const uRes = glc.getUniformLocation(program, 'uRes');
  const uTime = glc.getUniformLocation(program, 'uTime');
  const uMotion = glc.getUniformLocation(program, 'uMotion');
  const uLight = glc.getUniformLocation(program, 'uLight');
  const uDrops = glc.getUniformLocation(program, 'uDrops');

  const drops: Drop[] = [];
  const dropData = new Float32Array(MAX_DROPS * 4);
  const startedAt = performance.now();
  const now = () => (performance.now() - startedAt) / 1000;

  let raf = 0;
  let lastFrame = 0;
  let enabled = document.documentElement.dataset.water !== 'off';
  let reduced = false;
  let targetLight = document.documentElement.dataset.theme === 'light' ? 1 : 0;
  let light = targetLight;
  let running = false;
  let destroyed = false;

  const resize = () => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    // Cap the number of shaded fragments: crisp enough for smooth water, kind
    // to integrated GPUs and high-DPI laptops.
    const maxPixels = 2_000_000;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    if (width * height * dpr * dpr > maxPixels) {
      dpr = Math.sqrt(maxPixels / (width * height));
    }
    const w = Math.max(320, Math.round(width * dpr));
    const h = Math.max(240, Math.round(height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    glc.viewport(0, 0, canvas.width, canvas.height);
  };

  const writeDrops = (time: number) => {
    // Expire old drops, keeping insertion order (newest last).
    while (drops.length && time - drops[0].start > 11) drops.shift();
    dropData.fill(0);
    for (let i = 0; i < drops.length && i < MAX_DROPS; i++) {
      const d = drops[i];
      dropData[i * 4] = d.u;
      dropData[i * 4 + 1] = d.v;
      dropData[i * 4 + 2] = d.start;
      dropData[i * 4 + 3] = d.strength;
    }
    glc.uniform4fv(uDrops, dropData);
  };

  const draw = (timestamp: number) => {
    const time = now();
    const dt = Math.min(0.05, lastFrame ? (timestamp - lastFrame) / 1000 : 0.016);
    lastFrame = timestamp;
    light += (targetLight - light) * Math.min(1, dt * 5.5);
    glc.uniform2f(uRes, canvas.width, canvas.height);
    glc.uniform1f(uTime, time);
    glc.uniform1f(uMotion, reduced ? 0 : 1);
    glc.uniform1f(uLight, light);
    writeDrops(time);
    glc.drawArrays(glc.TRIANGLES, 0, 3);
  };

  const loop = (timestamp: number) => {
    if (!running || destroyed) return;
    draw(timestamp);
    raf = requestAnimationFrame(loop);
  };

  const start = () => {
    if (running || destroyed || !enabled || reduced) return;
    running = true;
    lastFrame = 0;
    raf = requestAnimationFrame(loop);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (!running) draw(performance.now());
  });
  // ResizeObserver on the root element catches zoom, window and visualViewport
  // changes without listening to every pixel of a drag.
  resizeObserver.observe(document.documentElement);
  window.addEventListener('resize', resize, { passive: true });

  const onVisibility = () => {
    if (document.hidden) {
      stop();
    } else if (enabled) {
      start();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    stop();
    document.documentElement.classList.add('no-webgl');
  };
  const onContextRestored = () => {
    document.documentElement.classList.remove('no-webgl');
    resize();
    start();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  resize();
  // Paint one frame synchronously so the first paint already has water.
  draw(performance.now());
  if (enabled && !reduced) start();

  const addDrop = (u: number, v: number, strength: number) => {
    if (!enabled || reduced || !Number.isFinite(u) || !Number.isFinite(v)) return;
    if (drops.length >= MAX_DROPS) drops.shift();
    drops.push({ u, v, start: now(), strength });
    if (!running) start();
  };

  return {
    drop(clientX, clientY, strength = 1) {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      addDrop(clientX / w, 1 - clientY / h, strength);
    },
    dropFromElement(el, strength = 1) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      addDrop((rect.left + rect.width / 2) / w, 1 - (rect.top + rect.height / 2) / h, strength);
    },
    setEnabled(on) {
      enabled = on;
      if (!on) {
        stop();
        // Palette may have changed while paused; render one calm frame.
        draw(performance.now());
      } else {
        drops.length = 0;
        resize();
        start();
      }
    },
    setLight(isLight) {
      targetLight = isLight ? 1 : 0;
      if (!running) draw(performance.now());
    },
    setReducedMotion(isReduced) {
      reduced = isReduced;
      if (isReduced) {
        drops.length = 0;
        stop();
        // One calm, still frame in the current palette; no ticking timer.
        draw(performance.now());
      } else {
        start();
      }
    },
    intro() {
      if (!enabled || reduced) return;
      const w = window.innerWidth || 1;
      const desktop = w >= 900;
      // A quiet single drop over the hero's right-hand side, never over text.
      addDrop(desktop ? 0.73 : 0.5, desktop ? 0.68 : 0.72, desktop ? 0.62 : 0.5);
    },
    destroy() {
      destroyed = true;
      stop();
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      glc.deleteProgram(program);
      glc.deleteShader(vs);
      glc.deleteShader(fs);
      glc.deleteBuffer(buffer);
    },
  };
}
