/* ============================================================
   hero-scene.js — the iridescent glass cluster behind the hero.
   Real refraction + physical iridescence (MeshPhysicalMaterial),
   a procedural environment (no external HDR), cursor-reactive
   rotation, a click "pop", and additive dust.
   ============================================================ */
import * as THREE from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---- tiny deterministic value noise, used to bake an organic blob ---- */
function hash3(x, y, z) {
  let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
function vnoise(x, y, z) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z);
  const fx = x - ix,
    fy = y - iy,
    fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy),
    sz = fz * fz * (3 - 2 * fz);
  const c = (dx, dy, dz) => hash3(ix + dx, iy + dy, iz + dz);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), sx);
  const x10 = lerp(c(0, 1, 0), c(1, 1, 0), sx);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), sx);
  const x11 = lerp(c(0, 1, 1), c(1, 1, 1), sx);
  return lerp(lerp(x00, x10, sy), lerp(x01, x11, sy), sz);
}

function bakeBlob(radius, detail, amount) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    const f =
      vnoise(n.x * 1.6 + 4.2, n.y * 1.6 + 1.7, n.z * 1.6 + 9.1) * 0.66 +
      vnoise(n.x * 3.4, n.y * 3.4, n.z * 3.4) * 0.34;
    v.addScaledVector(n, (f - 0.5) * amount * radius);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ---- procedural environment: a painted gradient dome, PMREM-filtered ---- */
function makeEnvTexture(dark) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 256);
  if (dark) {
    g.addColorStop(0, '#04030a');
    g.addColorStop(0.28, '#1b3a5c');
    g.addColorStop(0.46, '#7be8ff');
    g.addColorStop(0.62, '#b79bff');
    g.addColorStop(0.78, '#ff8ad8');
    g.addColorStop(1, '#120a1c');
  } else {
    g.addColorStop(0, '#dfe7f5');
    g.addColorStop(0.3, '#9fd8ee');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(0.68, '#d5c2ff');
    g.addColorStop(0.85, '#ffc2e6');
    g.addColorStop(1, '#f3eefb');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  /* soft light blobs give the glass something to catch */
  const blobs = dark
    ? [
        [120, 60, 90, 'rgba(255,255,255,0.85)'],
        [400, 190, 130, 'rgba(255,180,240,0.55)'],
        [280, 40, 70, 'rgba(140,255,255,0.6)'],
      ]
    : [
        [140, 70, 110, 'rgba(255,255,255,0.95)'],
        [390, 180, 140, 'rgba(255,220,250,0.7)'],
      ];
  blobs.forEach(([x, y, r, col]) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHeroScene(canvas, opts = {}) {
  const reduced = !!opts.reduced;
  const lowPower = !!opts.lowPower;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !lowPower,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if ('transmissionResolutionScale' in renderer) renderer.transmissionResolutionScale = 0.5;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7.4);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envRT = null;
  function applyEnv(dark) {
    const tex = makeEnvTexture(dark);
    const next = pmrem.fromEquirectangular(tex);
    tex.dispose();
    if (envRT) envRT.dispose();
    envRT = next;
    scene.environment = envRT.texture;
  }
  applyEnv(opts.dark !== false);

  /* ---------- lights: subtle, the env does most of the work ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xff8ad8, 26, 18);
  rim.position.set(-4, -2, 2);
  scene.add(rim);
  const rim2 = new THREE.PointLight(0x7be8ff, 22, 18);
  rim2.position.set(4, 3, -3);
  scene.add(rim2);

  /* ---------- the cluster ---------- */
  const group = new THREE.Group();
  scene.add(group);

  /* candy-chrome: reads as iridescent glass without needing a lit
     scene behind it to refract, so it never turns grey */
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.94,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessRange: [140, 900],
    envMapIntensity: 1.6,
  });

  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1,
    roughness: 0.16,
    iridescence: 1,
    iridescenceIOR: 1.8,
    iridescenceThicknessRange: [80, 620],
    envMapIntensity: 1.7,
  });

  const blob = new THREE.Mesh(bakeBlob(1.24, 5, 0.26), glass);
  blob.position.set(0.15, 0.15, 0);
  group.add(blob);

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.44, 0.14, lowPower ? 96 : 180, 24),
    chrome
  );
  knot.position.set(-2.35, 1.05, -0.6);
  group.add(knot);

  const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.5, 8, 24), glass);
  pill.position.set(1.95, -1.35, 0.4);
  pill.rotation.z = 0.6;
  group.add(pill);

  const gem = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), chrome);
  gem.position.set(2.15, 1.5, -1.3);
  group.add(gem);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.02, 8, 200), chrome);
  ring.rotation.set(1.15, 0.35, 0);
  group.add(ring);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.013, 8, 200), chrome);
  ring2.rotation.set(-0.9, 0.9, 0.4);
  group.add(ring2);

  const floaters = [
    { m: knot, sp: 0.55, amp: 0.22, ph: 0 },
    { m: pill, sp: 0.45, amp: 0.3, ph: 1.7 },
    { m: gem, sp: 0.65, amp: 0.26, ph: 3.4 },
  ];

  /* ---------- dust ---------- */
  const DUST = lowPower ? 500 : 1400;
  const dPos = new Float32Array(DUST * 3);
  const dSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const r = 3 + Math.random() * 6;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    dPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
    dPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    dPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r * 0.55 - 1;
    dSeed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dSeed, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: opts.dark === false ? 0.34 : 0.62 },
      uScale: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime; uniform vec2 uPointer; uniform float uScale;
      varying float vSeed; varying float vFade;
      void main(){
        vSeed = aSeed;
        vec3 p = position;
        p.y += sin(uTime * (0.22 + aSeed * 0.4) + aSeed * 22.0) * 0.5;
        p.x += cos(uTime * (0.16 + aSeed * 0.3) + aSeed * 15.0) * 0.4;
        p.xy += uPointer * (0.5 + aSeed * 1.4);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vFade = smoothstep(24.0, 4.0, -mv.z);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.6 + aSeed * 1.5) * uScale * (16.0 / -mv.z) * 4.0;
      }`,
    fragmentShader: /* glsl */ `

      varying float vSeed; varying float vFade;
      uniform float uOpacity;
      vec3 irid(float t){ return 0.55 + 0.45 * cos(6.28318 * (vec3(0.0, 0.22, 0.46) + t)); }
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d) * vFade * uOpacity * (0.35 + vSeed * 0.65);
        gl_FragColor = vec4(irid(vSeed * 0.8 + 0.1), a);
      }`,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* ---------- interaction state ---------- */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  let pop = 0;
  let scrollP = 0;
  let running = true;
  let t = 0;
  let last = performance.now();
  const drag = { active: false, x: 0, y: 0, vx: 0, vy: 0, rx: 0, ry: 0 };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* keep the cluster in frame on narrow screens */
    const fit = clamp(w / 1280, 0.62, 1);
    group.scale.setScalar(fit);
    /* keep the left column clear for the headline on wide screens */
    group.position.x = w >= 1024 ? 1.4 * fit : 0;
    dustMat.uniforms.uScale.value = Math.min(window.devicePixelRatio || 1, 1.6) * fit;
    camera.position.z = lerp(9.4, 7.2, fit);
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;

    smooth.x = lerp(smooth.x, pointer.x, 0.055);
    smooth.y = lerp(smooth.y, pointer.y, 0.055);

    if (!reduced) {
      drag.vx *= 0.94;
      drag.vy *= 0.94;
      drag.rx += drag.vy;
      drag.ry += drag.vx;

      group.rotation.y = smooth.x * 0.42 + t * 0.055 + drag.ry;
      group.rotation.x = -smooth.y * 0.3 + drag.rx;
      group.position.y = -scrollP * 1.5 + Math.sin(t * 0.5) * 0.06;

      blob.rotation.y = t * 0.12;
      blob.rotation.x = Math.sin(t * 0.2) * 0.12;
      ring.rotation.z = t * 0.09;
      ring2.rotation.z = -t * 0.06;

      floaters.forEach((f) => {
        f.m.position.y = f.m.userData.baseY ?? (f.m.userData.baseY = f.m.position.y);
        f.m.position.y += Math.sin(t * f.sp + f.ph) * f.amp;
        f.m.rotation.x += dt * 0.3;
        f.m.rotation.y += dt * 0.42;
      });

      pop = lerp(pop, 0, 0.06);
      const s = 1 + pop;
      blob.scale.setScalar(s);

      camera.position.x = smooth.x * 0.5;
      camera.position.y = -smooth.y * 0.32;
      camera.lookAt(0, group.position.y * 0.4, 0);

      dustMat.uniforms.uTime.value = t;
      dustMat.uniforms.uPointer.value.set(smooth.x * 0.7, -smooth.y * 0.7);
      dust.rotation.y = t * 0.02;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  /* ---------- public API ---------- */
  const api = {
    resize,
    setPointer(nx, ny) {
      pointer.x = nx;
      pointer.y = ny;
    },
    setScroll(p) {
      scrollP = p;
    },
    punch(force = 0.14) {
      pop = force;
    },
    dragStart(x, y) {
      drag.active = true;
      drag.x = x;
      drag.y = y;
    },
    dragMove(x, y) {
      if (!drag.active) return;
      drag.vx += (x - drag.x) * 0.00035;
      drag.vy += (y - drag.y) * 0.00025;
      drag.x = x;
      drag.y = y;
    },
    dragEnd() {
      drag.active = false;
    },
    setTheme(dark) {
      applyEnv(dark);
      dustMat.uniforms.uOpacity.value = dark ? 0.62 : 0.34;
      renderer.toneMappingExposure = dark ? 1.05 : 1.18;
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
  };

  resize();
  if (reduced) {
    renderer.render(scene, camera);
  } else {
    requestAnimationFrame(frame);
  }
  return api;
}
