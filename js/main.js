// Un único bucle rAF para toda la página: Lenis avanza primero, después cada parte lee el scroll
// y escribe sus estilos directamente.
import { crearEscena } from './escena.js';

window.__listo = true;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const ease = (t) => 1 - (1 - t) ** 3;

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esMovil = matchMedia('(max-width: 760px)');

/* ---------- Scroll suave ---------- */
let lenis = null;
if (!reducido && window.Lenis) lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });

const suscritos = new Set();
const bucle = (t) => {
  lenis?.raf(t);
  suscritos.forEach((fn) => fn(t));
  requestAnimationFrame(bucle);
};
requestAnimationFrame(bucle);

/* ---------- Escenario ---------- */
const escenario = document.querySelector('#sistema');
const lienzo = escenario.querySelector('.escenario__lienzo');
const capa = escenario.querySelector('.etiquetas');
const hero = escenario.querySelector('[data-beat="hero"]');
const pasos = [...escenario.querySelectorAll('.beat--paso')];
const fase = escenario.querySelector('.hud__fase');
const barra = escenario.querySelector('.hud__barra i');
const pista = escenario.querySelector('.pista');

// Ventanas de cada tarjeta (progreso del escenario)
const VENTANAS = [[0.19, 0.34], [0.42, 0.56], [0.64, 0.78], [0.86, 1.01]];
const FASES = ['Sistema · Vitrina Digital', 'Fase 01 / 04 · Captación', 'Fase 02 / 04 · Producción', 'Fase 03 / 04 · Orquestación', 'Fase 04 / 04 · Entrega'];
const BORDE = 0.035;

let escena = null;
try {
  escena = crearEscena(lienzo, capa, { reducido });
} catch (e) {
  console.warn('WebGL no disponible', e);
}
if (!escena) lienzo.style.display = 'none';

function progreso() {
  const r = escenario.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-r.top / Math.max(1, r.height - vh)), r, vh };
}

let ultimo = -1;
let faseActual = -1;
suscritos.add((ms) => {
  const { p, r, vh } = progreso();
  if (r.bottom < 0 || r.top > vh) return;
  const cambio = Math.abs(p - ultimo) > 0.00005;
  if (escena && (cambio || !reducido)) escena.render(p, ms / 1000);
  if (!cambio) return;
  ultimo = p;

  const movil = esMovil.matches;
  const colocar = (el, o) => {
    const dy = (1 - o) * 22;
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.transform = movil ? `translate3d(0, ${dy}px, 0)` : `translate3d(0, calc(-50% + ${dy}px), 0)`;
  };

  colocar(hero, 1 - ease(range(p, 0.06, 0.12)));
  pasos.forEach((el, i) => {
    const [a, b] = VENTANAS[i];
    colocar(el, ease(range(p, a - BORDE, a)) * (1 - range(p, b, b + BORDE)));
  });
  pista.style.opacity = String(1 - range(p, 0.01, 0.05));
  barra.style.transform = `scaleX(${p.toFixed(4)})`;

  let f = 0;
  VENTANAS.forEach(([a], i) => { if (p >= a - 0.06) f = i + 1; });
  if (f !== faseActual) {
    faseActual = f;
    fase.textContent = FASES[f];
  }
});

addEventListener('resize', () => {
  escena?.resize();
  ultimo = -1;
  ajustarMarca();
});

/* ---------- Enlaces internos ---------- */
function irA(destino) {
  if (lenis) lenis.scrollTo(destino, { duration: 1.6 });
  else window.scrollTo({ top: typeof destino === 'number' ? destino : destino.getBoundingClientRect().top + scrollY });
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    // Las tarjetas del escenario no tienen posición propia: se llega a ellas por su ventana de progreso.
    if (id === '#sistema' || id === '#paso-1') {
      e.preventDefault();
      const top = escenario.getBoundingClientRect().top + scrollY;
      irA(top + 0.265 * (escenario.offsetHeight - innerHeight));
      return;
    }
    if (id === '#inicio') { e.preventDefault(); irA(0); return; }
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    irA(el);
  });
});

/* ---------- Entradas ---------- */
const objetivos = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  objetivos.forEach((el) => io.observe(el));
} else {
  objetivos.forEach((el) => el.classList.add('is-in'));
}

/* ---------- Palabra ajustada al ancho ---------- */
const marca = document.querySelector('[data-ajustar]');
function ajustarMarca() {
  if (!marca) return;
  const caja = marca.parentElement;
  marca.style.fontSize = '100px';
  const ancho = marca.getBoundingClientRect().width;
  if (ancho > 0) marca.style.fontSize = `${(100 * caja.clientWidth) / ancho * 0.995}px`;
}
ajustarMarca();
document.fonts?.ready.then(ajustarMarca);

/* ---------- Hora local de Cádiz ---------- */
const hora = document.querySelector('[data-hora]');
const formato = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
const pintarHora = () => { if (hora) hora.textContent = formato.format(new Date()); };
pintarHora();
setInterval(pintarHora, 15000);
