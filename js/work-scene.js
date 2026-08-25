/* ============================================================
   work-scene.js — one particle system that morphs between a
   different formation per project (sphere, orbit, helix, lattice,
   network, vortex, wave, knot, dna, scan). Cursor pushes the
   particles around; drag spins the formation.
   ============================================================ */
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const STAGGER = 0.4;

/* progress for one particle — must mirror the vertex shader exactly */
function pProgress(mix, seed) {
  const t = clamp((mix * (1 + STAGGER) - seed * STAGGER) / 1, 0, 1);
  return t * t * (3 - 2 * t);
}

/* ---------------- formations ---------------- */
const builders = {
  sphere(n, out) {
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = golden * i;
      const rad = 1.5 * (0.92 + Math.random() * 0.1);
      out[i * 3] = Math.cos(th) * r * rad;
      out[i * 3 + 1] = y * rad;
      out[i * 3 + 2] = Math.sin(th) * r * rad;
    }
  },
  orbit(n, out) {
    const rings = [
      { r: 0.75, tx: 0.2, tz: 0.1 },
      { r: 1.15, tx: 1.2, tz: 0.4 },
      { r: 1.55, tx: -0.7, tz: 0.9 },
      { r: 1.95, tx: 0.6, tz: -1.1 },
    ];
    for (let i = 0; i < n; i++) {
      if (i % 7 === 0) {
        /* the core the agents orbit */
        const u = Math.random() * TAU,
          v = Math.acos(2 * Math.random() - 1),
          rr = 0.32 * Math.cbrt(Math.random());
        out[i * 3] = Math.sin(v) * Math.cos(u) * rr;
        out[i * 3 + 1] = Math.cos(v) * rr;
        out[i * 3 + 2] = Math.sin(v) * Math.sin(u) * rr;
        continue;
      }
      const ring = rings[i % rings.length];
      const a = Math.random() * TAU;
      const jitter = rnd(-0.035, 0.035);
      let x = Math.cos(a) * (ring.r + jitter);
      let y = rnd(-0.03, 0.03);
      let z = Math.sin(a) * (ring.r + jitter);
      const cx = Math.cos(ring.tx),
        sx = Math.sin(ring.tx);
      const y1 = y * cx - z * sx,
        z1 = y * sx + z * cx;
      const cz = Math.cos(ring.tz),
        sz = Math.sin(ring.tz);
      out[i * 3] = x * cz - y1 * sz;
      out[i * 3 + 1] = x * sz + y1 * cz;
      out[i * 3 + 2] = z1;
    }
  },
  helix(n, out) {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const a = t * TAU * 5;
      const r = 1.05 + rnd(-0.06, 0.06);
      out[i * 3] = Math.cos(a) * r;
      out[i * 3 + 1] = (t - 0.5) * 3.5;
      out[i * 3 + 2] = Math.sin(a) * r;
    }
  },
  lattice(n, out) {
    const side = Math.ceil(Math.cbrt(n));
    let i = 0;
    for (let x = 0; x < side && i < n; x++)
      for (let y = 0; y < side && i < n; y++)
        for (let z = 0; z < side && i < n; z++, i++) {
          out[i * 3] = ((x / (side - 1)) * 2 - 1) * 1.5 + rnd(-0.02, 0.02);
          out[i * 3 + 1] = ((y / (side - 1)) * 2 - 1) * 1.5 + rnd(-0.02, 0.02);
          out[i * 3 + 2] = ((z / (side - 1)) * 2 - 1) * 1.5 + rnd(-0.02, 0.02);
        }
    for (; i < n; i++) {
      out[i * 3] = rnd(-1.5, 1.5);
      out[i * 3 + 1] = rnd(-1.5, 1.5);
      out[i * 3 + 2] = rnd(-1.5, 1.5);
    }
  },
  network(n, out) {
    const K = 14;
    const nodes = [];
    for (let k = 0; k < K; k++) {
      const u = Math.random() * TAU,
        v = Math.acos(2 * Math.random() - 1);
      const r = 1.45;
      nodes.push([Math.sin(v) * Math.cos(u) * r, Math.cos(v) * r, Math.sin(v) * Math.sin(u) * r]);
    }
    for (let i = 0; i < n; i++) {
      if (i % 3 === 0) {
        const a = nodes[i % K];
        out[i * 3] = a[0] + rnd(-0.12, 0.12);
        out[i * 3 + 1] = a[1] + rnd(-0.12, 0.12);
        out[i * 3 + 2] = a[2] + rnd(-0.12, 0.12);
      } else {
        const a = nodes[i % K];
        const b = nodes[(i * 5 + 3) % K];
        const t = Math.random();
        const bow = 0.72 + 0.28 * (1 - Math.abs(t - 0.5) * 2);
        out[i * 3] = (a[0] + (b[0] - a[0]) * t) * bow;
        out[i * 3 + 1] = (a[1] + (b[1] - a[1]) * t) * bow;
        out[i * 3 + 2] = (a[2] + (b[2] - a[2]) * t) * bow;
      }
    }
  },
  vortex(n, out) {
    for (let i = 0; i < n; i++) {
      const t = Math.pow(i / n, 0.75);
      const a = t * TAU * 7 + rnd(-0.1, 0.1);
      const r = 0.12 + t * 1.85;
      out[i * 3] = Math.cos(a) * r;
      out[i * 3 + 1] = 1.5 - t * 3 + rnd(-0.04, 0.04);
      out[i * 3 + 2] = Math.sin(a) * r;
    }
  },
  wave(n, out) {
    const side = Math.ceil(Math.sqrt(n));
    for (let i = 0; i < n; i++) {
      const gx = i % side,
        gz = Math.floor(i / side);
      const x = (gx / (side - 1)) * 2 - 1;
      const z = (gz / (side - 1)) * 2 - 1;
      const d = Math.sqrt(x * x + z * z);
      out[i * 3] = x * 1.85;
      out[i * 3 + 1] = Math.sin(d * 6.5) * 0.5 * (1 - d * 0.55);
      out[i * 3 + 2] = z * 1.85;
    }
  },
  knot(n, out) {
    const p = 2,
      q = 3;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU;
      const r = 0.75 * (2 + Math.cos(q * t));
      const x = r * Math.cos(p * t);
      const y = r * Math.sin(p * t);
      const z = 0.75 * Math.sin(q * t);
      const j = 0.1;
      out[i * 3] = x * 0.62 + rnd(-j, j);
      out[i * 3 + 1] = y * 0.62 + rnd(-j, j);
      out[i * 3 + 2] = z + rnd(-j, j);
    }
  },
  dna(n, out) {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const a = t * TAU * 3.2;
      const y = (t - 0.5) * 3.6;
      if (i % 9 === 0) {
        /* rungs between the two strands */
        const s = Math.random();
        out[i * 3] = Math.cos(a) * 0.95 * (1 - 2 * s);
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = Math.sin(a) * 0.95 * (1 - 2 * s);
      } else {
        const side = i % 2 === 0 ? 0 : Math.PI;
        out[i * 3] = Math.cos(a + side) * 0.95 + rnd(-0.04, 0.04);
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = Math.sin(a + side) * 0.95 + rnd(-0.04, 0.04);
      }
    }
  },
  scan(n, out) {
    for (let i = 0; i < n; i++) {
      if (i % 6 === 0) {
        /* the fault line running across the plate */
        const t = Math.random();
        const x = (t - 0.5) * 3.4;
        const y = Math.sin(t * 9) * 0.42 + Math.sin(t * 23) * 0.12;
        out[i * 3] = x;
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = rnd(-0.05, 0.05) + 0.14;
      } else {
        const ring = Math.floor(Math.random() * 9) / 9;
        const a = Math.random() * TAU;
        const r = 0.25 + ring * 1.6;
        out[i * 3] = Math.cos(a) * r;
        out[i * 3 + 1] = Math.sin(a) * r;
        out[i * 3 + 2] = rnd(-0.06, 0.06) - 0.1;
      }
    }
  },
};

export const SCENE_KEYS = Object.keys(builders);

export function createWorkScene(canvas, opts = {}) {
  const reduced = !!opts.reduced;
  const lowPower = !!opts.lowPower;
  const COUNT = lowPower ? 5000 : 14000;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 0, 6.2);

  const group = new THREE.Group();
  scene.add(group);

  /* cache every formation once */
  const cache = {};
  function positionsFor(key) {
    const k = builders[key] ? key : 'sphere';
    if (!cache[k]) {
      const arr = new Float32Array(COUNT * 3);
      builders[k](COUNT, arr);
      cache[k] = arr;
    }
    return cache[k];
  }

  const aA = new Float32Array(positionsFor('sphere'));
  const aB = new Float32Array(positionsFor('sphere'));
  const seeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) seeds[i] = Math.random();

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
  const attrA = new THREE.BufferAttribute(aA, 3);
  const attrB = new THREE.BufferAttribute(aB, 3);
  attrA.setUsage(THREE.DynamicDrawUsage);
  attrB.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aA', attrA);
  geo.setAttribute('aB', attrB);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);

  const uniforms = {
    uMix: { value: 1 },
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector3(99, 99, 0) },
    uSize: { value: 1 },
    uHue: { value: 0 },
    uBright: { value: 1 },
    uBurst: { value: 0 },
    uLight: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aA;
      attribute vec3 aB;
      attribute float aSeed;
      uniform float uMix, uTime, uSize, uBurst;
      uniform vec3 uPointer;
      varying float vSeed; varying float vRad; varying float vGlow;

      float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float noise(vec3 p){
        vec3 i = floor(p); vec3 f = fract(p);
        vec3 s = f * f * (3.0 - 2.0 * f);
        float n000 = hash(i), n100 = hash(i + vec3(1,0,0));
        float n010 = hash(i + vec3(0,1,0)), n110 = hash(i + vec3(1,1,0));
        float n001 = hash(i + vec3(0,0,1)), n101 = hash(i + vec3(1,0,1));
        float n011 = hash(i + vec3(0,1,1)), n111 = hash(i + vec3(1,1,1));
        float x00 = mix(n000, n100, s.x), x10 = mix(n010, n110, s.x);
        float x01 = mix(n001, n101, s.x), x11 = mix(n011, n111, s.x);
        return mix(mix(x00, x10, s.y), mix(x01, x11, s.y), s.z);
      }

      void main(){
        vSeed = aSeed;
        float st = ${STAGGER.toFixed(2)};
        float t = clamp((uMix * (1.0 + st) - aSeed * st), 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 p = mix(aA, aB, t);

        /* particles bow outwards mid-flight so morphs feel elastic */
        float flight = sin(t * 3.14159);
        p += normalize(p + 0.001) * flight * (0.25 + aSeed * 0.5);

        /* lazy drift keeps the formation alive when idle */
        float n = noise(p * 0.85 + vec3(uTime * 0.11, uTime * 0.08, aSeed * 4.0));
        p += (vec3(n, noise(p.yzx * 0.9 + uTime * 0.1), noise(p.zxy * 0.9 - uTime * 0.09)) - 0.5) * 0.22;

        /* cursor pushes a soft hole through the cloud */
        vec2 d = p.xy - uPointer.xy;
        float dist = length(d);
        float push = smoothstep(1.15, 0.0, dist) * 0.85;
        p.xy += normalize(d + 0.0001) * push;
        p.z += push * 0.25;
        p *= 1.0 + uBurst * (0.12 + aSeed * 0.1);

        vRad = length(p);
        vGlow = push + flight * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (1.0 + aSeed * 1.3 + push * 1.8) * (17.0 / -mv.z);
      }`,
    fragmentShader: /* glsl */ `

      varying float vSeed; varying float vRad; varying float vGlow;
      uniform float uHue, uTime, uBright, uLight;
      vec3 irid(float t){ return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.2, 0.45) + t)); }
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d) * (0.3 + vSeed * 0.34) * uBright;
        vec3 c = irid(vRad * 0.19 + vSeed * 0.14 + uHue + uTime * 0.02);
        c += vGlow * 0.55;
        /* on light surfaces the additive glow disappears — go dark + opaque instead */
        c = mix(c, c * 0.34, uLight);
        gl_FragColor = vec4(c, a * (1.0 + vGlow * 0.7) * (1.0 + uLight * 1.4));
      }`,
  });

  const points = new THREE.Points(geo, material);
  group.add(points);

  /* faint wireframe cage for depth cues */
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.55, 1)),
    new THREE.LineBasicMaterial({ color: 0x8f8fb5, transparent: true, opacity: 0.07 })
  );
  group.add(cage);

  /* ---------- morph ---------- */
  let current = 'sphere';
  let tween = null;

  function morphTo(key, duration = 1.5) {
    const target = positionsFor(key);
    if (key === current && uniforms.uMix.value >= 1) return;
    /* freeze the current interpolated shape into A, aim B at the new one */
    const mix = uniforms.uMix.value;
    for (let i = 0; i < COUNT; i++) {
      const t = pProgress(mix, seeds[i]);
      const o = i * 3;
      aA[o] = aA[o] + (aB[o] - aA[o]) * t;
      aA[o + 1] = aA[o + 1] + (aB[o + 1] - aA[o + 1]) * t;
      aA[o + 2] = aA[o + 2] + (aB[o + 2] - aA[o + 2]) * t;
    }
    aB.set(target);
    attrA.needsUpdate = true;
    attrB.needsUpdate = true;
    uniforms.uMix.value = 0;
    uniforms.uHue.value = (SCENE_KEYS.indexOf(key) + 1) * 0.11;
    current = key;
    tween = { t: 0, d: reduced ? 0.01 : duration };
  }

  /* ---------- interaction ---------- */
  const pointer = new THREE.Vector2(99, 99);
  const smooth = new THREE.Vector2(99, 99);
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { active: false, x: 0, y: 0, vx: 0, vy: 0, rx: 0, ry: 0 };
  let running = false;
  let t = 0;
  let last = performance.now();
  let burst = 0;

  function resize() {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    uniforms.uSize.value = dpr * Math.max(0.75, Math.min(1.4, w / 620));
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    uniforms.uTime.value = t;

    if (tween) {
      tween.t += dt / tween.d;
      const x = clamp(tween.t, 0, 1);
      /* easeOutQuint — snappy arrival */
      uniforms.uMix.value = 1 - Math.pow(1 - x, 5);
      if (x >= 1) tween = null;
    }

    smooth.lerp(pointer, 0.12);
    uniforms.uPointer.value.set(smooth.x * 2.4, smooth.y * 2.4, 0);

    burst *= 0.92;
    uniforms.uBurst.value = burst;

    drag.vx *= 0.93;
    drag.vy *= 0.93;
    drag.rx += drag.vy;
    drag.ry += drag.vx;

    tilt.tx = -smooth.y * 0.22;
    tilt.ty = smooth.x * 0.3;
    tilt.x += (tilt.tx - tilt.x) * 0.05;
    tilt.y += (tilt.ty - tilt.y) * 0.05;

    if (!reduced) {
      group.rotation.y = t * 0.12 + tilt.y + drag.ry;
      group.rotation.x = tilt.x + drag.rx;
      cage.rotation.y = -t * 0.06;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  const api = {
    resize,
    morphTo,
    current: () => current,
    setPointer(nx, ny) {
      pointer.set(nx, ny);
    },
    clearPointer() {
      pointer.set(99, 99);
      smooth.set(99, 99);
    },
    burst(v = 0.5) {
      burst = v;
    },
    dragStart(x, y) {
      drag.active = true;
      drag.x = x;
      drag.y = y;
    },
    dragMove(x, y) {
      if (!drag.active) return;
      drag.vx += (x - drag.x) * 0.0004;
      drag.vy += (y - drag.y) * 0.0003;
      drag.x = x;
      drag.y = y;
    },
    dragEnd() {
      drag.active = false;
    },
    setTheme(dark) {
      uniforms.uBright.value = dark ? 1 : 1;
      uniforms.uLight.value = dark ? 0 : 1;
      material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      material.needsUpdate = true;
      cage.material.opacity = dark ? 0.07 : 0.12;
      cage.material.color.set(dark ? 0x8f8fb5 : 0x3a3450);
    },
    pause() {
      running = false;
    },
    resume() {
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    },
    render() {
      renderer.render(scene, camera);
    },
  };

  resize();
  api.resume();
  return api;
}
