// Escena 3D del portfolio: el sistema de agentes de Vitrina Digital se monta con el scroll.
// Todo lo que se mueve es aritmética sobre p (0–1, el progreso del escenario fijo).
//
// 0.00–0.10  héroe: el núcleo (el sistema) gira a la derecha del titular
// 0.10–0.38  captación: aparece el campo de negocios, un anillo lo barre y los elegidos viajan al núcleo
// 0.37–0.56  producción: del núcleo salen cuatro entregables (web, QR, reservas, chatbot)
// 0.56–0.80  orquestación: la cámara se aleja y aparece la red de agentes con pulsos entre ellos
// 0.80–1.00  entrega: los entregables se ordenan dentro de un escaparate y el núcleo queda encima
import * as THREE from 'three';

const ACENTO = '#ffb23f';
const FONDO = 0x06080d;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const ease = (t) => 1 - (1 - t) ** 3;
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Recorrido de cámara: claves de progreso → posición. Las claves repetidas son pausas.
const CAMARA = [
  [0.0, [0, 0.2, 8.2]],
  [0.08, [0, 0.2, 8.2]],
  [0.21, [0, 7.5, 17]],
  [0.33, [3, 3.5, 12.5]],
  [0.41, [0.8, 0.5, 8.4]],
  [0.55, [-0.8, 0.2, 8.0]],
  [0.65, [-5.5, 4, 12.5]],
  [0.78, [-2.5, 5.5, 13.5]],
  [0.87, [0, 0.5, 11.2]],
  [1.0, [0, 0.4, 10.6]],
];

const ORBITA = [[-2.7, 1.0, 0.3], [-1.0, -1.75, 1.0], [1.0, 1.8, -0.3], [2.7, -0.9, 0.5]];
const REJILLA = [[-0.84, 1.04, 0.12], [0.84, 1.04, 0.12], [-0.84, -1.04, 0.12], [0.84, -1.04, 0.12]];
const AGENTES = ['Captación', 'Cualificación', 'Contacto', 'Propuesta', 'Producción', 'Revisión', 'Seguimiento'];
const ENTREGABLES = [
  ['web', '01 · WEB', 'Página web'],
  ['qr', '02 · QR', 'Carta digital'],
  ['reservas', '03 · RESERVAS', 'Reservas online'],
  ['chat', '04 · CHATBOT', 'Atención 24/7'],
];

function camaraEn(p, out) {
  for (let i = 0; i < CAMARA.length - 1; i++) {
    const [t0, a] = CAMARA[i];
    const [t1, b] = CAMARA[i + 1];
    if (p <= t1 || i === CAMARA.length - 2) {
      const t = smooth(range(p, t0, t1));
      return out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
    }
  }
  return out;
}

/* ---------------- texturas dibujadas en canvas ---------------- */

function brillo() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,190,90,1)');
  r.addColorStop(0.25, 'rgba(255,178,63,0.45)');
  r.addColorStop(1, 'rgba(255,178,63,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function caja(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function dibujarPanel(g, tipo, etiqueta, titulo) {
  const BLANCO = '#ece9e2';
  const TENUE = 'rgba(236,233,226,0.22)';
  g.clearRect(0, 0, 512, 640);
  caja(g, 4, 4, 504, 632, 36);
  g.fillStyle = '#0e131c';
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(255,178,63,0.6)';
  g.stroke();
  g.fillStyle = ACENTO;
  g.font = '500 22px "JetBrains Mono", Consolas, monospace';
  g.fillText(etiqueta, 40, 72);
  g.fillStyle = BLANCO;
  g.font = '600 42px Inter, "Segoe UI", sans-serif';
  g.fillText(titulo, 40, 126);

  if (tipo === 'web') {
    caja(g, 40, 170, 432, 420, 18);
    g.strokeStyle = TENUE;
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(40, 214);
    g.lineTo(472, 214);
    g.stroke();
    [66, 88, 110].forEach((x) => { g.beginPath(); g.arc(x, 192, 6, 0, Math.PI * 2); g.fillStyle = TENUE; g.fill(); });
    g.fillStyle = BLANCO;
    caja(g, 68, 256, 250, 20, 10); g.fill();
    caja(g, 68, 290, 190, 20, 10); g.fill();
    g.fillStyle = TENUE;
    caja(g, 68, 334, 220, 12, 6); g.fill();
    caja(g, 68, 356, 180, 12, 6); g.fill();
    g.fillStyle = ACENTO;
    caja(g, 68, 396, 150, 44, 22); g.fill();
    g.fillStyle = 'rgba(255,178,63,0.16)';
    caja(g, 312, 250, 132, 190, 14); g.fill();
    g.fillStyle = TENUE;
    [0, 1, 2].forEach((i) => { caja(g, 68 + i * 128, 474, 112, 88, 12); g.fill(); });
  }

  if (tipo === 'qr') {
    const n = 25;
    const s = 15;
    const x0 = 256 - (n * s) / 2;
    const y0 = 176;
    let semilla = 7;
    const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    g.fillStyle = BLANCO;
    const finder = (cx, cy) => (cx >= 0 && cx < 7 && cy >= 0 && cy < 7);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const enFinder = finder(x, y) || finder(x - (n - 7), y) || finder(x, y - (n - 7));
        if (enFinder) continue;
        if (azar() > 0.52) g.fillRect(x0 + x * s, y0 + y * s, s - 1, s - 1);
      }
    }
    [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([fx, fy]) => {
      const X = x0 + fx * s, Y = y0 + fy * s;
      g.fillStyle = BLANCO; g.fillRect(X, Y, 7 * s, 7 * s);
      g.fillStyle = '#0e131c'; g.fillRect(X + s, Y + s, 5 * s, 5 * s);
      g.fillStyle = ACENTO; g.fillRect(X + 2 * s, Y + 2 * s, 3 * s, 3 * s);
    });
    g.fillStyle = 'rgba(236,233,226,0.6)';
    g.font = '500 22px "JetBrains Mono", Consolas, monospace';
    g.fillText('Escanea · ver la carta', 40, 600);
  }

  if (tipo === 'reservas') {
    g.fillStyle = 'rgba(236,233,226,0.6)';
    g.font = '500 22px "JetBrains Mono", Consolas, monospace';
    'LMXJVSD'.split('').forEach((d, i) => g.fillText(d, 56 + i * 61, 190));
    const ocupadas = new Set([2, 5, 9, 10, 16, 20, 23, 27, 30]);
    for (let i = 0; i < 35; i++) {
      const x = 40 + (i % 7) * 61;
      const y = 212 + Math.floor(i / 7) * 61;
      caja(g, x, y, 52, 52, 10);
      if (i === 18) { g.fillStyle = ACENTO; g.fill(); }
      else if (ocupadas.has(i)) { g.fillStyle = 'rgba(236,233,226,0.16)'; g.fill(); }
      else { g.strokeStyle = 'rgba(236,233,226,0.14)'; g.lineWidth = 2; g.stroke(); }
    }
    g.fillStyle = BLANCO;
    g.font = '600 26px Inter, "Segoe UI", sans-serif';
    g.fillText('Reserva confirmada · 20:30', 40, 560);
    g.fillStyle = 'rgba(236,233,226,0.5)';
    g.font = '500 20px "JetBrains Mono", Consolas, monospace';
    g.fillText('Recordatorio automático enviado', 40, 600);
  }

  if (tipo === 'chat') {
    const burbuja = (texto, derecha, y) => {
      g.font = '500 25px Inter, "Segoe UI", sans-serif';
      const w = g.measureText(texto).width + 44;
      const x = derecha ? 472 - w : 40;
      caja(g, x, y, w, 58, 24);
      g.fillStyle = derecha ? ACENTO : 'rgba(236,233,226,0.12)';
      g.fill();
      g.fillStyle = derecha ? '#1a1205' : BLANCO;
      g.fillText(texto, x + 22, y + 38);
    };
    burbuja('¿Abrís el domingo?', true, 180);
    burbuja('Sí, de 10:00 a 14:00.', false, 258);
    burbuja('¿Te reservo mesa?', false, 330);
    burbuja('Sí, para cuatro', true, 410);
    [0, 1, 2].forEach((i) => { g.beginPath(); g.arc(70 + i * 22, 524, 7, 0, Math.PI * 2); g.fillStyle = i === 0 ? ACENTO : 'rgba(236,233,226,0.3)'; g.fill(); });
    g.fillStyle = 'rgba(236,233,226,0.5)';
    g.font = '500 20px "JetBrains Mono", Consolas, monospace';
    g.fillText('Responde al momento', 40, 600);
  }
}

/* ---------------- escena ---------------- */

export function crearEscena(lienzo, capaEtiquetas, { reducido = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;

  const movil = window.innerWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, movil ? 1.6 : 1.75));
  renderer.setClearColor(FONDO, 1);

  const escena = new THREE.Scene();
  escena.fog = new THREE.FogExp2(FONDO, 0.028);
  const camara = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  const acento = new THREE.Color(ACENTO);
  const texBrillo = brillo();

  /* Núcleo: el sistema */
  const nucleo = new THREE.Group();
  const icoGeo = new THREE.IcosahedronGeometry(1.4, 1);
  const aristas = new THREE.LineSegments(
    new THREE.EdgesGeometry(icoGeo),
    new THREE.LineBasicMaterial({ color: acento, transparent: true, opacity: 0.85 }),
  );
  const interior = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.72, 0)),
    new THREE.LineBasicMaterial({ color: 0xece9e2, transparent: true, opacity: 0.55 }),
  );
  const vertices = new THREE.Points(
    icoGeo,
    new THREE.PointsMaterial({ color: 0xffe2b0, size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.95 }),
  );
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrillo, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.setScalar(3.4);
  nucleo.add(aristas, interior, vertices, halo);
  escena.add(nucleo);

  /* Campo de negocios */
  const N = movil ? 750 : 1500;
  const pos = new Float32Array(N * 3);
  const sel = new Float32Array(N);
  const rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = 5.5 + Math.random() ** 0.8 * 17;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 3.2 * (r / 11);
    pos[i * 3 + 2] = Math.sin(a) * r;
    sel[i] = Math.random() < 0.09 ? 1 : 0;
    rnd[i] = Math.random();
  }
  const campoGeo = new THREE.BufferGeometry();
  campoGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  campoGeo.setAttribute('aSel', new THREE.BufferAttribute(sel, 1));
  campoGeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
  const campoMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uPull: { value: 0 },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uSelect: { value: 0 },
      uKeep: { value: 1 },
      uPixel: { value: renderer.getPixelRatio() },
      uAccent: { value: acento },
      uBase: { value: new THREE.Color('#aab2c4') },
    },
    vertexShader: /* glsl */ `
      attribute float aSel;
      attribute float aRnd;
      uniform float uPull, uTime, uPixel;
      varying float vSel;
      varying float vPulled;
      void main() {
        vec3 p = position;
        float t = clamp((uPull - aRnd * 0.55) / 0.45, 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        p = mix(p, normalize(p) * 1.05, t * aSel);
        p.y += sin(uTime * 0.5 + aRnd * 30.0) * 0.08 * (1.0 - aSel * t);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (3.6 + aSel * 4.4) * uPixel * (16.0 / -mv.z);
        vSel = aSel;
        vPulled = t * aSel;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity, uSelect, uKeep;
      uniform vec3 uAccent, uBase;
      varying float vSel;
      varying float vPulled;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d);
        float s = vSel * uSelect;
        vec3 col = mix(uBase, uAccent, s);
        float op = uOpacity * a * mix(0.62, 1.0, s);
        op = max(op, vPulled * a * uKeep);
        gl_FragColor = vec4(col, op);
      }`,
  });
  const campo = new THREE.Points(campoGeo, campoMat);
  escena.add(campo);

  /* Anillo que barre el campo */
  const anillo = new THREE.Mesh(
    new THREE.RingGeometry(0.985, 1, 160),
    new THREE.MeshBasicMaterial({ color: acento, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  anillo.rotation.x = -Math.PI / 2;
  escena.add(anillo);

  /* Entregables */
  const paneles = [];
  const lienzos = [];
  const panelGeo = new THREE.PlaneGeometry(1.5, 1.875);
  ENTREGABLES.forEach(([tipo, etiqueta, titulo]) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 640;
    dibujarPanel(c.getContext('2d'), tipo, etiqueta, titulo);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const m = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.visible = false;
    escena.add(m);
    paneles.push(m);
    lienzos.push([c, tex, tipo, etiqueta, titulo]);
  });
  // Redibuja con las fuentes web cuando estén cargadas
  document.fonts?.ready.then(() => {
    lienzos.forEach(([c, tex, tipo, etiqueta, titulo]) => {
      dibujarPanel(c.getContext('2d'), tipo, etiqueta, titulo);
      tex.needsUpdate = true;
    });
  });

  /* Escaparate final */
  const forma = new THREE.Shape();
  {
    const w = 4.1, h = 4.9, r = 0.36, x = -w / 2, y = -h / 2;
    forma.moveTo(x + r, y);
    forma.lineTo(x + w - r, y);
    forma.quadraticCurveTo(x + w, y, x + w, y + r);
    forma.lineTo(x + w, y + h - r);
    forma.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    forma.lineTo(x + r, y + h);
    forma.quadraticCurveTo(x, y + h, x, y + h - r);
    forma.lineTo(x, y + r);
    forma.quadraticCurveTo(x, y, x + r, y);
  }
  const marco = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(forma.getPoints(12)),
    new THREE.LineBasicMaterial({ color: acento, transparent: true, opacity: 0 }),
  );
  const cristal = new THREE.Mesh(
    new THREE.ShapeGeometry(forma, 12),
    new THREE.MeshBasicMaterial({ color: 0x0d1118, transparent: true, opacity: 0, depthWrite: false }),
  );
  cristal.position.z = -0.06;
  const escaparate = new THREE.Group();
  escaparate.add(cristal, marco);
  escaparate.visible = false;
  escena.add(escaparate);

  /* Red de agentes */
  const red = new THREE.Group();
  const nodos = [];
  const nodoGeo = new THREE.IcosahedronGeometry(0.13, 1);
  const nodoMat = new THREE.MeshBasicMaterial({ color: acento, transparent: true, opacity: 0 });
  const haloMat = new THREE.SpriteMaterial({ map: texBrillo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  AGENTES.forEach((_, i) => {
    const y = 1 - (i + 0.5) * (2 / AGENTES.length);
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const v = new THREE.Vector3(Math.cos(a) * r * 4.8, y * 2.8, Math.sin(a) * r * 4.8);
    const m = new THREE.Mesh(nodoGeo, nodoMat);
    m.position.copy(v);
    const h = new THREE.Sprite(haloMat);
    h.scale.setScalar(0.9);
    h.position.copy(v);
    red.add(m, h);
    nodos.push(v);
  });
  const tramos = [];
  nodos.forEach((v, i) => {
    tramos.push([new THREE.Vector3(), v]);
    tramos.push([v, nodos[(i + 1) % nodos.length]]);
  });
  const lineasPos = [];
  tramos.forEach(([a, b]) => lineasPos.push(a.x, a.y, a.z, b.x, b.y, b.z));
  const lineasGeo = new THREE.BufferGeometry();
  lineasGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineasPos, 3));
  const lineasMat = new THREE.LineBasicMaterial({ color: 0xece9e2, transparent: true, opacity: 0 });
  red.add(new THREE.LineSegments(lineasGeo, lineasMat));
  const PULSOS = tramos.length * 2;
  const pulsosPos = new Float32Array(PULSOS * 3);
  const pulsosGeo = new THREE.BufferGeometry();
  pulsosGeo.setAttribute('position', new THREE.BufferAttribute(pulsosPos, 3));
  const pulsosMat = new THREE.PointsMaterial({ color: acento, size: 0.16, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  red.add(new THREE.Points(pulsosGeo, pulsosMat));
  red.visible = false;
  escena.add(red);

  const etiquetas = AGENTES.map((nombre) => {
    const el = document.createElement('span');
    el.className = 'etiqueta-nodo';
    el.textContent = nombre;
    capaEtiquetas.appendChild(el);
    return el;
  });

  /* Tamaño y encuadre */
  let W = 1, H = 1, k = 1;
  function resize() {
    W = lienzo.clientWidth || window.innerWidth;
    H = lienzo.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    const aspecto = W / H;
    camara.aspect = aspecto;
    // Escritorio: el sujeto a la derecha del texto. Móvil: arriba, sobre la tarjeta.
    if (aspecto > 1.05) camara.setViewOffset(W, H, -0.17 * W, 0, W, H);
    else camara.setViewOffset(W, H, 0, 0.2 * H, W, H);
    k = aspecto < 1 ? clamp(1.1 / aspecto, 1, 2.6) : 1;
    camara.updateProjectionMatrix();
  }
  resize();

  const tmp = new THREE.Vector3();
  const mira = new THREE.Vector3();
  const qFrente = new THREE.Quaternion();
  const proy = new THREE.Vector3();

  function render(p, segundos) {
    const t = reducido ? p * 40 : segundos;

    // Cámara
    const tE = ease(range(p, 0.8, 0.9)); // entrega
    mira.set(0, 0.35 * tE, 0);
    camaraEn(p, tmp);
    tmp.sub(mira).multiplyScalar(k).add(mira);
    camara.position.copy(tmp);
    camara.lookAt(mira);

    // Campo de negocios y barrido
    const tCampo = ease(range(p, 0.08, 0.2)) * (1 - range(p, 0.38, 0.46));
    campoMat.uniforms.uOpacity.value = tCampo * 0.9;
    campoMat.uniforms.uSelect.value = ease(range(p, 0.18, 0.26));
    campoMat.uniforms.uPull.value = range(p, 0.24, 0.37);
    campoMat.uniforms.uKeep.value = 1 - range(p, 0.36, 0.41);
    campoMat.uniforms.uTime.value = t;
    campo.visible = p < 0.5;
    campo.rotation.y = p * 0.8 + (reducido ? 0 : segundos * 0.015);
    const s = range(p, 0.15, 0.33);
    anillo.visible = s > 0 && s < 1;
    anillo.scale.setScalar(lerp(1.5, 24, ease(s)));
    anillo.material.opacity = Math.sin(Math.PI * s) * 0.6;

    // Núcleo
    const absorbe = range(p, 0.26, 0.4);
    nucleo.position.y = lerp(0, 3.05, tE);
    const late = reducido ? 0 : Math.sin(segundos * 2.2) * 0.025;
    nucleo.scale.setScalar(lerp(1, 0.34, tE) * (1 + 0.12 * absorbe * (1 - tE) + late));
    nucleo.rotation.set(0.35 + p * 1.1, t * 0.18 + p * 3.2, 0);
    interior.rotation.set(-t * 0.3, t * 0.22, 0);
    halo.material.opacity = 0.45 + 0.35 * absorbe;

    // Entregables
    const tEm = ease(range(p, 0.37, 0.47));
    const tDim = range(p, 0.57, 0.64) * (1 - tE);
    qFrente.copy(camara.quaternion).slerp(new THREE.Quaternion(), tE);
    paneles.forEach((m, i) => {
      const o = ORBITA[i], g = REJILLA[i];
      const fuera = 1 + 0.3 * tDim;
      const flota = reducido ? 0 : Math.sin(segundos * 0.9 + i * 1.7) * 0.07 * (1 - tE);
      m.position.set(
        lerp(lerp(0, o[0] * fuera, tEm), g[0], tE),
        lerp(lerp(0, o[1] * fuera, tEm), g[1], tE) + flota,
        lerp(lerp(0, o[2] * fuera, tEm), g[2], tE),
      );
      m.scale.setScalar(lerp(0.15, 1, tEm) * lerp(1, 0.95, tE));
      m.quaternion.copy(qFrente);
      m.material.opacity = tEm * (1 - 0.82 * tDim);
      m.visible = m.material.opacity > 0.005;
    });

    // Escaparate
    escaparate.visible = tE > 0.001;
    marco.material.opacity = tE;
    cristal.material.opacity = tE * 0.75;
    escaparate.scale.setScalar(lerp(0.85, 1, tE));

    // Red de agentes
    const tN = ease(range(p, 0.56, 0.66)) * (1 - range(p, 0.79, 0.86));
    red.visible = tN > 0.001;
    if (red.visible) {
      red.rotation.y = p * 1.4 + (reducido ? 0 : segundos * 0.03);
      nodoMat.opacity = tN;
      haloMat.opacity = tN * 0.7;
      lineasMat.opacity = tN * 0.35;
      pulsosMat.opacity = tN;
      for (let i = 0; i < PULSOS; i++) {
        const [a, b] = tramos[i >> 1];
        const f = (t * 0.35 + (i & 1) * 0.5 + (i >> 1) * 0.137) % 1;
        pulsosPos[i * 3] = lerp(a.x, b.x, f);
        pulsosPos[i * 3 + 1] = lerp(a.y, b.y, f);
        pulsosPos[i * 3 + 2] = lerp(a.z, b.z, f);
      }
      pulsosGeo.attributes.position.needsUpdate = true;
      red.updateMatrixWorld();
    }
    etiquetas.forEach((el, i) => {
      if (!red.visible) { el.style.opacity = '0'; return; }
      proy.copy(nodos[i]).applyMatrix4(red.matrixWorld).project(camara);
      const delante = proy.z < 1;
      const x = (proy.x * 0.5 + 0.5) * W + 12;
      const y = (-proy.y * 0.5 + 0.5) * H - 10;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = delante ? String(tN) : '0';
    });

    renderer.render(escena, camara);
  }

  return { render, resize };
}
