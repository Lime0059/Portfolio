/* Portfolio · aplicación de página única (SPA) en HTML, CSS y JS puros, sin frameworks.
   index.html es el "navegador" (contenedor padre). Cada pestaña carga un fragmento
   de paginas/<id>.html dentro de #host, sin recargar el sitio. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Configuración ---------- */
const DOMINIO = 'lime0059.github.io/Portfolio/';
const CANTIDAD = { branding: 7, gamedev: 8, otros: 4 };   // si faltan proyectos se rellenan con "Próximamente"
const TAMANOS = ['lg', 'sm', 'md', 'wide', 'md', 'lg', 'sm', 'wide'];   // tamaños de los cuadros de Game dev
const RUTAS = [
  { id: 'inicio',   t: 'Inicio',   i: 'home', home: true },
  { id: 'sobre-mi', t: 'Sobre mí', i: 'user' },
  { id: 'branding', t: 'Branding', i: 'brush' },
  { id: 'gamedev',  t: 'Game dev', i: 'pad' },
  { id: 'otros',    t: 'Otros',    i: 'spark' }
];
const ICONOS = {
  home:  '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  user:  '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
  brush: '<svg viewBox="0 0 24 24"><path d="M20 4L10 14"/><path d="M10 14c-3 0-5 1.5-5 4 0 1.5-1 2-2 2 3 1.500 8 1 8-3 0-1.500-.4-2.200-1-3z"/></svg>',
  pad:   '<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="11" rx="5.500"/><path d="M7 10v5M4.500 12.500h5"/><circle cx="16" cy="11.500" r=".9"/><circle cx="18.500" cy="14" r=".9"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z"/></svg>'
};
const esVideo = f => /\.(mp4|webm)$/i.test(f || '');
const conHover = matchMedia('(hover:hover)').matches;
const reducir = matchMedia('(prefers-reduced-motion:reduce)').matches;

let DATOS = {}, actual = -1;
const cache = {};

/* ---------- Pestañas ---------- */
RUTAS.forEach(r => {
  const a = document.createElement('a');
  a.href = '#/' + r.id; a.className = 'tab' + (r.home ? ' tab-home' : '');
  a.title = r.t; a.setAttribute('aria-label', r.t);
  a.innerHTML = ICONOS[r.i] + (r.home ? '' : `<span class="t">${r.t}</span><span class="x" aria-hidden="true">✕</span>`);
  $('#tabs').appendChild(a);
});
$('#tabs').addEventListener('click', e => { if (e.target.closest('.x')) e.preventDefault(); });   // la ✕ es solo estética

/* ---------- Burbujas y cuadros ---------- */
function burbuja(i, cara, tag = 'button', attrs = '', extra = '') {
  const w = document.createElement('div');
  w.className = 'b';
  w.style.setProperty('--d', 18 + (i * 13) % 34);                 // profundidad del parallax
  w.innerHTML = `<div class="in" style="--t:${6 + (i * 1.3) % 3}s;--dl:-${(i * 1.7).toFixed(1)}s">
    <${tag} class="face" ${attrs}>${cara}</${tag}>${extra}</div>`;
  return w;
}
function caraProyecto(p, n) {
  const cap = p.etiqueta ? '' : `<span class="cap">${p.titulo}</span>`;
  if (p.imagen) {
    return esVideo(p.imagen)
      ? `<video src="${p.imagen}#t=0.1" muted loop playsinline preload="metadata"></video>${cap}`
      : `<img${p.logo ? ' class="logo"' : ''} src="${p.imagen}" alt="${p.titulo}" loading="lazy">${cap}`;
  }
  return `<span class="ph">${String(n).padStart(2, '0')}</span>${cap}`;
}
/* Game dev: siempre se ve el nombre; si el juego tiene logotipo se muestra el logotipo en su lugar */
function caraJuego(p, n) {
  const medio = p.imagen
    ? (esVideo(p.imagen) ? `<video src="${p.imagen}#t=0.1" muted loop playsinline preload="metadata"></video>`
                         : `<img src="${p.imagen}" alt="" loading="lazy">`)
    : `<span class="ph">${String(n).padStart(2, '0')}</span>`;
  const marca = p.logotipo
    ? `<span class="tile-scrim"></span><img class="tile-logo" src="${p.logotipo}" alt="${p.titulo}">`
    : `<span class="tile-cap">${p.titulo}</span>`;
  return medio + marca;
}
/* Videos de preview: con el mouse encima (o foco de teclado); en pantallas táctiles, solo mientras están a la vista */
function activarVideo(face) {
  const v = $('video', face); if (!v) return;
  const play = () => v.play().catch(() => {}), stop = () => v.pause();
  if (conHover) {
    face.addEventListener('mouseenter', play); face.addEventListener('mouseleave', stop);
    face.addEventListener('focus', play);      face.addEventListener('blur', stop);
  } else {
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : stop()), { threshold: .6 }).observe(face);
  }
}
function poblar(root) {
  $$('[data-cat]', root).forEach(cont => {
    const cat = cont.dataset.cat, lista = DATOS[cat] || [], total = Math.max(CANTIDAD[cat] || 0, lista.length);
    for (let i = 0; i < total; i++) {
      const p = lista[i] || { titulo: 'Próximamente', pagina: null };
      const juego = cat === 'gamedev';
      const etiqueta = p.etiqueta ? `<span class="lbl">${p.etiqueta}</span>` : '';
      const b = burbuja(i, juego ? caraJuego(p, i + 1) : caraProyecto(p, i + 1), 'button', `aria-label="${p.titulo}"`, etiqueta);
      if (juego) b.classList.add('t', TAMANOS[i % TAMANOS.length]);
      const face = $('.face', b);
      face.addEventListener('click', () => abrir(p));
      activarVideo(face);
      cont.appendChild(b);
    }
    const chip = $('[data-count]', root);
    if (chip) chip.textContent = `${total} ${chip.dataset.unit || 'proyectos'}`;
  });
}

/* ---------- Ventana emergente (dentro del navegador) ---------- */
const modal = $('#modal'), fr = $('#fr');
function abrir(p) {
  if (p.pagina) { fr.removeAttribute('srcdoc'); fr.src = p.pagina; }
  else fr.srcdoc = '<body style="font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;color:#716c67;background:#e1ddda"><p>Este proyecto llegará pronto.</p>';
  modal.hidden = false; $('#x').focus();
}
function cerrar() { modal.hidden = true; fr.src = 'about:blank'; }
$('#x').addEventListener('click', cerrar);
modal.addEventListener('click', e => { if (e.target === modal) cerrar(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) cerrar(); });

/* ---------- Navegación entre secciones ---------- */
const host = $('#host'), view = $('#view');
const rutaHash = () => { const m = location.hash.match(/^#\/([\w-]+)/); return Math.max(0, RUTAS.findIndex(r => r.id === (m && m[1]))); };
async function mostrar(i) {
  const r = RUTAS[i]; actual = i;
  $$('.tab').forEach((t, k) => {
    t.classList.toggle('on', k === i); t.setAttribute('aria-current', k === i ? 'page' : 'false');
    if (k === i) t.scrollIntoView({ inline: 'center', block: 'nearest' });
  });
  $('#back').disabled = i === 0; $('#fwd').disabled = i === RUTAS.length - 1;
  $('#url').innerHTML = `<span class="d">${DOMINIO}</span><span class="p">${i ? r.id : ''}</span>`;
  document.title = `${r.t} · Esteban Alba`;
  if (!modal.hidden) cerrar();
  let html = cache[r.id];
  if (!html) {
    try { const res = await fetch(`paginas/${r.id}.html`, { cache: 'no-cache' }); if (!res.ok) throw 0; html = cache[r.id] = await res.text(); }
    catch (e) { html = '<section class="page"><p class="err">No se pudo cargar esta página. Abre el sitio con Live Server o desde GitHub Pages, no con doble clic.</p></section>'; }
  }
  if (actual !== i) return;                    // ya se cambió de pestaña mientras cargaba
  host.innerHTML = html; view.scrollTop = 0; poblar(host);
}
$('#back').addEventListener('click', () => { if (actual > 0) location.hash = '#/' + RUTAS[actual - 1].id; });
$('#fwd').addEventListener('click', () => { if (actual < RUTAS.length - 1) location.hash = '#/' + RUTAS[actual + 1].id; });
$('#reload').addEventListener('click', () => location.reload());
addEventListener('hashchange', () => mostrar(rutaHash()));

/* ---------- Parallax con el mouse ---------- */
if (conHover && !reducir) {
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  (function loop() {
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    const s = document.documentElement.style;
    s.setProperty('--mx', mx.toFixed(4)); s.setProperty('--my', my.toFixed(4));
    requestAnimationFrame(loop);
  })();
}

/* ---------- Fondo: cuadrícula que se ilumina con el mouse ---------- */
(function fondo() {
  const cv = $('#bg'), cx = cv.getContext('2d'), S = 44;
  let W, H, cols, rows, heat, vivo = false;
  function medir() {
    const r = window.devicePixelRatio || 1;
    W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0);
    cols = Math.ceil(W / S); rows = Math.ceil(H / S); heat = new Float32Array(cols * rows); pintar();
  }
  function pintar() {
    cx.clearRect(0, 0, W, H);
    for (let i = 0; i < heat.length; i++) {
      const h = heat[i]; if (h <= 0) continue;
      // de un naranja arena suave (celda recién tocada) a un gris cálido muy claro (la estela se desvanece)
      cx.fillStyle = `rgba(${205 + h}, ${200 - 36 * h | 0}, ${194 - 72 * h | 0}, ${(.4 * h).toFixed(3)})`;
      cx.fillRect((i % cols) * S, Math.floor(i / cols) * S, S, S);
    }
    cx.strokeStyle = 'rgba(51,51,51,.07)'; cx.lineWidth = 1; cx.beginPath();
    for (let x = 0; x <= W; x += S) { cx.moveTo(x + .5, 0); cx.lineTo(x + .5, H); }
    for (let y = 0; y <= H; y += S) { cx.moveTo(0, y + .5); cx.lineTo(W, y + .5); }
    cx.stroke();
  }
  function tick() {
    let activo = false;
    for (let i = 0; i < heat.length; i++) if (heat[i] > 0) { heat[i] *= .93; if (heat[i] < .02) heat[i] = 0; else activo = true; }
    pintar(); vivo = activo; if (activo) requestAnimationFrame(tick);
  }
  if (!reducir) addEventListener('pointermove', e => {
    const c = Math.floor(e.clientX / S), r = Math.floor(e.clientY / S);
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    heat[r * cols + c] = 1; if (!vivo) { vivo = true; requestAnimationFrame(tick); }
  });
  addEventListener('resize', medir); medir();
})();

/* ---------- Arranque ---------- */
(async () => {
  try { DATOS = await (await fetch('proyectos.json', { cache: 'no-cache' })).json(); }
  catch (e) { console.warn('No se pudo cargar proyectos.json: debe estar junto a index.html y el sitio debe abrirse con Live Server o GitHub Pages (no con doble clic).'); }
  mostrar(rutaHash());
})();
