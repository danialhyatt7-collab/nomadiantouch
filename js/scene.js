/* ═══════════════════════════════════════════════════════════
   NOMADIAN TOUCH — the cosmos
   A breathing particle orb wrapped in a luminous ring,
   drifting through a winter-quiet starfield.
   Scroll drives the camera on a slow orbital journey.
   ═══════════════════════════════════════════════════════════ */

import * as THREE from '../vendor/three.module.min.js';

const isMobile = matchMedia('(max-width: 719px)').matches;
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── tiny helpers ─────────────────────────────────────────── */
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function radialTexture(stops, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [off, col] of stops) grad.addColorStop(off, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* GLSL — Ashima simplex noise (3D) */
const SNOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

export function createCosmos(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const DPR_CAP = isMobile ? 1.8 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio, DPR_CAP));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070a14);

  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 260);
  camera.position.set(0, 0.2, 7.4);

  /* ════════ NEBULA VEILS ════════ */
  const nebulaColors = [
    'rgba(58, 74, 140,', // indigo
    'rgba(46, 96, 104,', // teal
    'rgba(88, 66, 132,', // violet
    'rgba(120, 108, 90,', // faint warm
  ];
  const nebGroup = new THREE.Group();
  const nebulae = [];
  for (let i = 0; i < 9; i++) {
    const col = nebulaColors[i % nebulaColors.length];
    const tex = radialTexture([
      [0, `${col}0.85)`],
      [0.4, `${col}0.28)`],
      [1, `${col}0)`],
    ], 128);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.13 + Math.random() * 0.09,
    });
    const sp = new THREE.Sprite(mat);
    const a = (i / 9) * Math.PI * 2 + Math.random();
    sp.position.set(Math.cos(a) * (9 + Math.random() * 14), (Math.random() - 0.5) * 14, -6 - Math.random() * 26);
    const s = 16 + Math.random() * 26;
    sp.scale.set(s, s, 1);
    sp.userData = { baseOp: mat.opacity, ph: Math.random() * 10, sp: 0.02 + Math.random() * 0.04 };
    nebGroup.add(sp);
    nebulae.push(sp);
  }
  scene.add(nebGroup);

  /* ════════ STARFIELD ════════ */
  const STAR_N = isMobile ? 2400 : 3400;
  const starGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(STAR_N * 3);
    const rnd = new Float32Array(STAR_N * 3);
    for (let i = 0; i < STAR_N; i++) {
      // spherical shell so stars surround the whole journey
      const r = 26 + Math.pow(Math.random(), 0.6) * 110;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph) * 0.7;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      rnd[i * 3] = Math.random();
      rnd[i * 3 + 1] = Math.random();
      rnd[i * 3 + 2] = Math.random();
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 3));
  }
  const starMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPx: { value: renderer.getPixelRatio() },
    },
    vertexShader: /* glsl */`
      attribute vec3 aRnd;
      uniform float uTime, uPx;
      varying float vTw;
      varying vec3 vCol;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float tw = sin(uTime * (0.4 + aRnd.x * 1.4) + aRnd.y * 40.0);
        vTw = 0.55 + 0.45 * tw;
        // cool white / pale blue / rare warm star
        vCol = mix(vec3(0.78, 0.84, 1.0), vec3(1.0, 0.92, 0.78), step(0.92, aRnd.z));
        gl_PointSize = (0.9 + aRnd.z * 2.2) * uPx * (140.0 / -mv.z);
        gl_PointSize = min(gl_PointSize, 3.2 * uPx);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying float vTw;
      varying vec3 vCol;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d) * vTw;
        gl_FragColor = vec4(vCol, a * 0.85);
      }`,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ════════ SNOW-DUST (winter, drifting) ════════ */
  const DUST_N = isMobile ? 320 : 520;
  const dustGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(DUST_N * 3);
    const rnd = new Float32Array(DUST_N * 3);
    for (let i = 0; i < DUST_N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
      rnd[i * 3] = Math.random(); rnd[i * 3 + 1] = Math.random(); rnd[i * 3 + 2] = Math.random();
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dustGeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 3));
  }
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: /* glsl */`
      attribute vec3 aRnd;
      uniform float uTime, uPx;
      varying float vA;
      void main(){
        vec3 p = position;
        // slow sideways snow-drift, wrapped in a loop
        p.x += sin(uTime * 0.05 * (0.5 + aRnd.x) + aRnd.y * 20.0) * 1.4;
        p.y += mod(aRnd.z * 14.0 - uTime * (0.08 + aRnd.x * 0.12), 14.0) - 7.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vA = 0.12 + 0.3 * aRnd.y;
        gl_PointSize = (0.8 + aRnd.z * 1.6) * uPx * (60.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(0.75, 0.82, 1.0, smoothstep(0.5, 0.1, d) * vA);
      }`,
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  /* ════════ THE ORB ════════ */
  const orb = new THREE.Group();
  if (isMobile) orb.scale.setScalar(0.88);
  scene.add(orb);

  // — dark core with a frost-blue fresnel rim (the quiet planet)
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, isMobile ? 48 : 72, isMobile ? 48 : 72),
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec3 vN, vV, vP;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          vP = position;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        ${SNOISE}
        uniform float uTime, uReveal;
        varying vec3 vN, vV, vP;
        void main(){
          float fres = pow(1.0 - max(dot(vN, vV), 0.0), 2.6);
          // faint slow aurora crawling on the dark surface
          float n = snoise(vP * 2.4 + vec3(0.0, uTime * 0.05, 0.0));
          vec3 aurora = mix(vec3(0.10, 0.22, 0.30), vec3(0.22, 0.16, 0.34), 0.5 + 0.5 * n);
          vec3 base = vec3(0.012, 0.018, 0.038);
          vec3 rim = vec3(0.62, 0.72, 1.0) * fres * 1.15;
          vec3 col = base + aurora * 0.16 * (0.35 + 0.65 * fres) + rim;
          gl_FragColor = vec4(col * uReveal, 1.0);
        }`,
    })
  );
  orb.add(core);

  // — breathing particle shell (sphere ⇄ galaxy-disc as you scroll)
  const SHELL_N = isMobile ? 5200 : 8200;
  const shellGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(SHELL_N * 3);
    const rnd = new Float32Array(SHELL_N * 4);
    for (let i = 0; i < SHELL_N; i++) {
      // fibonacci-ish sphere for even coverage
      const t = (i + 0.5) / SHELL_N;
      const ph = Math.acos(1 - 2 * t);
      const th = Math.PI * (1 + Math.sqrt(5)) * i;
      pos[i * 3] = Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = Math.cos(ph);
      pos[i * 3 + 2] = Math.sin(ph) * Math.sin(th);
      rnd[i * 4] = Math.random(); rnd[i * 4 + 1] = Math.random();
      rnd[i * 4 + 2] = Math.random(); rnd[i * 4 + 3] = Math.random();
    }
    shellGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    shellGeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
  }
  const shellMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSpread: { value: 0 },
      uReveal: { value: 0 },
      uBreath: { value: 0 },
      uDim: { value: 1 },
      uPx: { value: renderer.getPixelRatio() },
    },
    vertexShader: /* glsl */`
      ${SNOISE}
      attribute vec4 aRnd;
      uniform float uTime, uSpread, uReveal, uBreath, uPx;
      varying float vGlow;
      varying vec3 vCol;
      void main(){
        vec3 dir = normalize(position);
        // breathing shell — noise ripples over the surface
        float n = snoise(dir * 2.2 + vec3(uTime * 0.12));
        float rad = 1.16 + n * 0.10 + uBreath * 0.055;
        vec3 onSphere = dir * rad;

        // dispersed state: a slow galaxy disc
        float swirl = aRnd.x * 6.2831 + uTime * (0.05 + aRnd.y * 0.07);
        float discR = 1.6 + aRnd.z * 3.4;
        vec3 onDisc = vec3(cos(swirl) * discR, (aRnd.w - 0.5) * 0.5 * (1.0 + aRnd.x), sin(swirl) * discR);

        float m = smoothstep(0.0, 1.0, uSpread);
        vec3 p = mix(onSphere, onDisc, m);

        // reveal: particles condense inward from far space
        p *= mix(3.5, 1.0, smoothstep(0.0, 1.0, uReveal));

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float tw = 0.6 + 0.4 * sin(uTime * (0.8 + aRnd.y * 1.6) + aRnd.x * 40.0);
        vGlow = tw * uReveal;

        // frost blue → pale lavender → rare gold ember
        vec3 cold = vec3(0.62, 0.74, 1.0);
        vec3 lav  = vec3(0.78, 0.72, 1.0);
        vec3 gold = vec3(1.0, 0.86, 0.6);
        vCol = mix(cold, lav, aRnd.z);
        vCol = mix(vCol, gold, step(0.955, aRnd.w) * 0.9);

        float size = (1.1 + aRnd.y * 2.1) * (1.0 + m * 0.4);
        gl_PointSize = size * uPx * (52.0 / -mv.z);
        gl_PointSize = min(gl_PointSize, 5.0 * uPx);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uDim;
      varying float vGlow;
      varying vec3 vCol;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.04, d);
        gl_FragColor = vec4(vCol, a * vGlow * 0.75 * uDim);
      }`,
  });
  const shell = new THREE.Points(shellGeo, shellMat);
  orb.add(shell);

  // — the luminous ring (our Gargantua accretion band, made gentle)
  const ringGeo = new THREE.RingGeometry(1.5, 3.15, isMobile ? 140 : 220, 6);
  const ringMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */`
      varying vec2 vP;
      void main(){
        vP = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      ${SNOISE}
      uniform float uTime, uReveal, uOpacity;
      varying vec2 vP;
      void main(){
        float r = length(vP);
        float rn = clamp((r - 1.5) / 1.65, 0.0, 1.0);
        float ang = atan(vP.y, vP.x);
        // hot inner edge cooling outward
        float body = pow(1.0 - rn, 2.6);
        float edge = smoothstep(0.0, 0.06, rn) ;
        // slow rotating streaks in the band
        float streak = snoise(vec3(cos(ang) * 2.0, sin(ang) * 2.0, rn * 5.0 - uTime * 0.16));
        streak = 0.62 + 0.38 * streak;
        // sparse glitter drifting along the ring
        float glit = snoise(vec3(cos(ang) * 9.0, sin(ang) * 9.0, uTime * 0.1));
        glit = pow(max(glit, 0.0), 3.0) * (1.0 - rn);
        vec3 warm = vec3(1.0, 0.88, 0.66);
        vec3 cool = vec3(0.55, 0.66, 1.0);
        vec3 col = mix(warm, cool, smoothstep(0.05, 0.75, rn));
        float a = body * streak * edge * 1.15 + glit * 0.6;
        gl_FragColor = vec4(col * (a * 2.5), min(a * 1.3, 1.0)) * uReveal * uOpacity;
      }`,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -1.35; // nearly edge-on, tilted like a bowed head
  ring.rotation.y = 0.18;
  orb.add(ring);

  // — camera-facing photon halo (gravitational-lens shimmer)
  const haloTex = radialTexture([
    [0, 'rgba(0,0,0,0)'],
    [0.40, 'rgba(0,0,0,0)'],
    [0.47, 'rgba(180,200,255,0.55)'],
    [0.5, 'rgba(235,242,255,0.9)'],
    [0.53, 'rgba(180,200,255,0.55)'],
    [0.62, 'rgba(0,0,0,0)'],
    [1, 'rgba(0,0,0,0)'],
  ], 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTex, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, opacity: 0.5,
  }));
  halo.scale.set(2.75, 2.75, 1);
  orb.add(halo);

  // — soft ambient glow behind everything
  const glowTex = radialTexture([
    [0, 'rgba(150,170,235,0.5)'],
    [0.35, 'rgba(110,130,205,0.16)'],
    [1, 'rgba(0,0,0,0)'],
  ], 256);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, opacity: 0.85,
  }));
  glow.scale.set(9, 9, 1);
  glow.position.z = -0.5;
  orb.add(glow);

  /* ════════ SHOOTING STARS ════════ */
  const meteorTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 8;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.75, 'rgba(200,215,255,0.5)');
    grad.addColorStop(1, 'rgba(255,255,255,0.95)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 8);
    return new THREE.CanvasTexture(c);
  })();
  const meteors = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.035),
      new THREE.MeshBasicMaterial({
        map: meteorTex, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity: 0,
      })
    );
    m.userData = { t: -1, delay: 4 + i * 7 + Math.random() * 6 };
    scene.add(m);
    meteors.push(m);
  }
  function fireMeteor(m, now) {
    const dir = new THREE.Vector3(-(0.6 + Math.random() * 0.6), -(0.25 + Math.random() * 0.4), 0).normalize();
    m.userData.t = now;
    m.userData.dur = 0.9 + Math.random() * 0.7;
    m.userData.from = new THREE.Vector3(6 + Math.random() * 8, 4 + Math.random() * 4, -14 - Math.random() * 10);
    m.userData.dir = dir;
    m.userData.dist = 10 + Math.random() * 8;
    m.rotation.z = Math.atan2(dir.y, dir.x);
  }

  /* ════════ SCROLL JOURNEY — keyframes ════════
     cam: position · look: lookAt target · orbP: orb group position
     spread: sphere⇄disc · ring: ring opacity · halo: halo opacity  */
  const mob = isMobile;
  const KEYS = mob ? [
    // mobile: orb lives high & deep, dimming behind copy
    { p: 0.00, cam: [0.0, 0.30, 7.4], look: [0, 0.55, 0], orbP: [0.0, 2.25, -1.1], spread: 0.00, ring: 1.00, halo: 0.50, rx: -1.35, dim: 1.00 },
    { p: 0.15, cam: [-0.8, 0.55, 6.6], look: [0, 0.30, 0], orbP: [1.0, 0.90, -4.0], spread: 0.06, ring: 0.80, halo: 0.30, rx: -1.15, dim: 0.42 },
    { p: 0.32, cam: [-1.4, 1.00, 6.2], look: [0, 0.20, 0], orbP: [-1.0, 1.00, -4.2], spread: 0.16, ring: 0.60, halo: 0.40, rx: -0.85, dim: 0.38 },
    { p: 0.50, cam: [-0.6, 1.60, 6.6], look: [0, 0.10, 0], orbP: [0.5, 0.70, -4.0], spread: 0.55, ring: 0.30, halo: 0.15, rx: -0.55, dim: 0.45 },
    { p: 0.66, cam: [0.6, 2.20, 7.8], look: [0, 0.10, 0], orbP: [0.0, 0.30, -4.6], spread: 0.92, ring: 0.12, halo: 0.05, rx: -0.40, dim: 0.55 },
    { p: 0.80, cam: [1.2, 1.00, 6.4], look: [0, 0.25, 0], orbP: [-0.7, 0.90, -4.0], spread: 0.38, ring: 0.60, halo: 0.28, rx: -0.85, dim: 0.42 },
    { p: 0.93, cam: [0.3, 0.45, 5.8], look: [0, 0.50, 0], orbP: [0.0, 3.10, -3.0], spread: 0.00, ring: 1.00, halo: 0.50, rx: -1.30, dim: 0.50 },
    { p: 1.00, cam: [0.0, 0.80, 9.8], look: [0, 0.55, 0], orbP: [0.0, 3.00, -1.6], spread: 0.00, ring: 1.00, halo: 0.50, rx: -1.35, dim: 0.95 },
  ] : [
    // desktop: text column left, orb sweeps the right hemisphere
    { p: 0.00, cam: [0.0, 0.30, 7.4], look: [0, 0.55, 0], orbP: [0.9, 0.85, -0.3], spread: 0.00, ring: 1.00, halo: 0.50, rx: -1.35, dim: 1.00 },
    { p: 0.15, cam: [-1.2, 0.55, 6.4], look: [0, 0.20, 0], orbP: [2.1, 0.40, -0.4], spread: 0.06, ring: 0.85, halo: 0.35, rx: -1.15, dim: 0.90 },
    { p: 0.32, cam: [-1.8, 1.10, 5.6], look: [0, 0.05, 0], orbP: [2.4, 0.15, -0.6], spread: 0.16, ring: 0.65, halo: 0.55, rx: -0.85, dim: 0.90 },
    { p: 0.50, cam: [-1.0, 1.90, 6.0], look: [0, -0.05, 0], orbP: [2.0, -0.10, -1.0], spread: 0.55, ring: 0.35, halo: 0.20, rx: -0.55, dim: 0.85 },
    { p: 0.66, cam: [0.8, 2.50, 7.8], look: [0, 0.00, 0], orbP: [0.9, -0.30, -1.6], spread: 0.92, ring: 0.15, halo: 0.06, rx: -0.40, dim: 0.85 },
    { p: 0.80, cam: [1.6, 1.10, 6.2], look: [0, 0.15, 0], orbP: [2.2, 0.15, -0.6], spread: 0.40, ring: 0.65, halo: 0.30, rx: -0.85, dim: 0.90 },
    { p: 0.93, cam: [0.4, 0.45, 5.6], look: [0, 0.45, 0], orbP: [0.6, 1.15, -0.2], spread: 0.00, ring: 1.00, halo: 0.55, rx: -1.30, dim: 0.85 },
    { p: 1.00, cam: [0.0, 0.80, 9.6], look: [0, 0.55, 0], orbP: [0.0, 1.10, 0.0], spread: 0.00, ring: 1.00, halo: 0.50, rx: -1.35, dim: 1.00 },
  ];

  function sampleKeys(p) {
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) {
      if (p >= KEYS[i].p && p <= KEYS[i + 1].p) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    }
    const t = smooth(a === b ? 0 : (p - a.p) / (b.p - a.p));
    const v3 = (ka, kb) => [lerp(ka[0], kb[0], t), lerp(ka[1], kb[1], t), lerp(ka[2], kb[2], t)];
    return {
      cam: v3(a.cam, b.cam),
      look: v3(a.look, b.look),
      orbP: v3(a.orbP, b.orbP),
      spread: lerp(a.spread, b.spread, t),
      ring: lerp(a.ring, b.ring, t),
      halo: lerp(a.halo, b.halo, t),
      rx: lerp(a.rx, b.rx, t),
      dim: lerp(a.dim, b.dim, t),
    };
  }

  /* ════════ STATE & LOOP ════════ */
  const state = {
    progress: 0,       // raw scroll progress 0..1
    smoothP: 0,
    mouse: { x: 0, y: 0 },
    sMouse: { x: 0, y: 0 },
    reveal: 0,
    running: true,
  };

  addEventListener('pointermove', (e) => {
    state.mouse.x = (e.clientX / innerWidth) * 2 - 1;
    state.mouse.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.setPixelRatio(Math.min(devicePixelRatio, DPR_CAP));
  });

  document.addEventListener('visibilitychange', () => {
    state.running = !document.hidden;
    if (state.running) { clock.getDelta(); tick(); }
  });

  const clock = new THREE.Clock();
  let elapsed = 0;

  function tick() {
    if (!state.running) return;
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // buttery: everything approaches its target, nothing jumps
    state.smoothP = lerp(state.smoothP, state.progress, 1 - Math.pow(0.001, dt));
    state.sMouse.x = lerp(state.sMouse.x, state.mouse.x, 1 - Math.pow(0.01, dt));
    state.sMouse.y = lerp(state.sMouse.y, state.mouse.y, 1 - Math.pow(0.01, dt));
    state.reveal = lerp(state.reveal, 1, dt * 1.1);

    const k = sampleKeys(state.smoothP);
    const par = prefersReduced ? 0 : 1;
    camera.position.set(
      k.cam[0] + state.sMouse.x * 0.35 * par,
      k.cam[1] - state.sMouse.y * 0.22 * par,
      k.cam[2]
    );
    camera.lookAt(k.look[0], k.look[1], k.look[2]);

    orb.position.set(k.orbP[0], k.orbP[1], k.orbP[2]);
    orb.rotation.y = elapsed * 0.04;

    // breathing at a calm exhale pace (~5.5s cycle)
    const breath = Math.sin(elapsed * (Math.PI * 2 / 5.5));
    shellMat.uniforms.uBreath.value = breath;
    shellMat.uniforms.uTime.value = elapsed;
    shellMat.uniforms.uSpread.value = k.spread;
    shellMat.uniforms.uReveal.value = state.reveal;
    shellMat.uniforms.uDim.value = k.dim;

    core.material.uniforms.uTime.value = elapsed;
    core.material.uniforms.uReveal.value = state.reveal * (0.25 + 0.75 * k.dim);
    core.scale.setScalar(1 + breath * 0.012);

    ring.rotation.x = k.rx;
    ring.rotation.z = elapsed * 0.02;
    ringMat.uniforms.uTime.value = elapsed;
    ringMat.uniforms.uReveal.value = state.reveal;
    ringMat.uniforms.uOpacity.value = k.ring * k.dim;

    halo.material.opacity = k.halo * k.dim * state.reveal * (0.85 + breath * 0.1);
    glow.material.opacity = (0.55 + breath * 0.08) * state.reveal * (0.45 + 0.55 * k.dim);

    starMat.uniforms.uTime.value = elapsed;
    dustMat.uniforms.uTime.value = elapsed;
    stars.rotation.y = elapsed * 0.004 + state.smoothP * 0.35;

    for (const sp of nebulae) {
      sp.material.opacity = sp.userData.baseOp * (0.75 + 0.25 * Math.sin(elapsed * sp.userData.sp * 4.0 + sp.userData.ph)) * state.reveal;
      sp.position.y += Math.sin(elapsed * sp.userData.sp + sp.userData.ph) * 0.0012;
    }

    if (!prefersReduced) {
      for (const m of meteors) {
        const u = m.userData;
        if (u.t < 0) { u.delay -= dt; if (u.delay <= 0) fireMeteor(m, elapsed); continue; }
        const t = (elapsed - u.t) / u.dur;
        if (t > 1) { u.t = -1; u.delay = 6 + Math.random() * 12; m.material.opacity = 0; continue; }
        m.position.copy(u.from).addScaledVector(u.dir, t * u.dist);
        m.material.opacity = Math.sin(t * Math.PI) * 0.7;
      }
    }

    renderer.render(scene, camera);
  }
  tick();

  return {
    setProgress(p) { state.progress = Math.max(0, Math.min(1, p)); },
    renderer,
  };
}
