/* ==========================================================================
   Angela Farfán · site.js (sin dependencias)
   Módulos: idioma · navegación · progreso · revelado · contadores · rotador
   red animada · retrato · pilares · pestañas · carriles · slider · acordeón
   filtros · pasos · modales · logos · analítica · consentimiento · asistente
   formulario de contacto
   ========================================================================== */
(function(){
"use strict";
document.documentElement.classList.remove("no-js");
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
const WA = "51953867652";
const MAIL = "angelafarfane@gmail.com";
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const AF = window.AF = {lang:"es", wa, WA, MAIL};

/* ─── Analítica (GA4 solo se carga en el dominio y si hay consentimiento; ver <head>) ─── */
AF.track = function(ev, params){ try { if (window.gtag) window.gtag("event", ev, params || {}); } catch(e){} };
document.addEventListener("click", e => {
  const a = e.target.closest("a,button"); if (!a) return;
  const href = a.getAttribute("href") || "";
  if (a.dataset.ev) AF.track(a.dataset.ev, {label: a.dataset.evLabel || a.textContent.trim().slice(0, 80)});
  else if (href.includes("wa.me/")) AF.track("clic_whatsapp", {ubicacion: a.closest("[id]") ? a.closest("[id]").id : "pagina"});
  else if (href.startsWith("mailto:")) AF.track("clic_correo", {ubicacion: a.closest("[id]") ? a.closest("[id]").id : "pagina"});
}, true);

/* ─── 1 · Idioma ES/EN ───────────────────────────────────────────────────
   Español va en el HTML. El inglés va en data-en (admite <em>, <b>, <br>).
   Atributos: data-en-alt, data-en-aria-label, data-en-placeholder, data-en-title.
   No anides elementos con data-en dentro de otro con data-en.            */
const ATTRS = ["alt","aria-label","placeholder","title"];
function applyLang(l){
  AF.lang = l;
  const html = document.documentElement;
  html.lang = l === "en" ? "en" : "es-PE";
  if (!html.dataset.titleEs) html.dataset.titleEs = document.title;
  document.title = (l === "en" && html.dataset.titleEn) ? html.dataset.titleEn : html.dataset.titleEs;
  const md = $('meta[name="description"]');
  if (md){ if (!md.dataset.es) md.dataset.es = md.content; md.content = (l === "en" && html.dataset.descEn) ? html.dataset.descEn : md.dataset.es; }
  $$("[data-en]").forEach(el => {
    if (el._es === undefined) el._es = el.innerHTML;
    el.innerHTML = l === "en" ? el.dataset.en : el._es;
  });
  ATTRS.forEach(a => $$(`[data-en-${a}]`).forEach(el => {
    const k = "_es_" + a;
    if (el[k] === undefined) el[k] = el.getAttribute(a) || "";
    el.setAttribute(a, l === "en" ? el.getAttribute("data-en-" + a) : el[k]);
  }));
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
  try { localStorage.setItem("af-lang", l); } catch(e){}
  document.dispatchEvent(new CustomEvent("af:lang", {detail:l}));
}
AF.setLang = applyLang;
AF.t = (es, en) => AF.lang === "en" ? en : es;
$$(".lang button").forEach(b => b.addEventListener("click", () => { applyLang(b.dataset.lang); AF.track("cambio_idioma", {idioma: b.dataset.lang}); }));

/* ─── 2 · Navegación ─────────────────────────────────────────────────── */
const nav = $(".nav"), menu = $("#menu"), burger = $("#burger");
const darkZones = () => $$(".hero,.page-hero,.dark,.editorial,.footer");
function paintNav(){
  if (!nav) return;
  const y = 36;
  const onDark = darkZones().some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
  nav.classList.toggle("on-dark", onDark);
  nav.classList.toggle("solid", scrollY > 10);
}
addEventListener("scroll", paintNav, {passive:true}); addEventListener("resize", paintNav); paintNav();
function closeMenu(){ if (!menu) return; menu.classList.remove("open"); burger && burger.setAttribute("aria-expanded","false"); document.body.style.overflow = ""; }
if (burger) burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? AF.t("Cerrar menú","Close menu") : AF.t("Abrir menú","Open menu"));
  document.body.style.overflow = open ? "hidden" : "";
});
const dds = $$(".dd");
const closeDds = except => dds.forEach(d => { if (d !== except){ d.classList.remove("open"); $("button", d).setAttribute("aria-expanded","false"); } });
dds.forEach(d => {
  const b = $("button", d);
  b.addEventListener("click", e => { e.stopPropagation(); const o = !d.classList.contains("open"); closeDds(d); d.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); });
  d.addEventListener("keydown", e => { if (e.key === "Escape"){ d.classList.remove("open"); b.setAttribute("aria-expanded","false"); b.focus(); } });
});
document.addEventListener("click", e => { if (!e.target.closest(".dd")) closeDds(); });
addEventListener("keydown", e => { if (e.key === "Escape"){ closeDds(); if (menu && menu.classList.contains("open")){ closeMenu(); burger.focus(); } } });
if (menu) $$("a", menu).forEach(a => a.addEventListener("click", closeMenu));
addEventListener("resize", () => { if (innerWidth > 1240) closeMenu(); });

/* ─── 3 · Barra de progreso ─────────────────────────────────────────── */
const bar = $("#progress"); let tick = false;
addEventListener("scroll", () => {
  if (!bar || tick) return; tick = true;
  requestAnimationFrame(() => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`; tick = false; });
}, {passive:true});

/* ─── 4 · Revelado y contadores ─────────────────────────────────────── */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("vista"); io.unobserve(e.target); } }), {rootMargin:"0px 0px -6% 0px", threshold:.05});
$$(".rev").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + "ms"; io.observe(el); });
const co = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; co.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, from = +(el.dataset.from || 0), suf = el.dataset.suffix || "";
  if (REDUCE){ el.textContent = end + suf; return; }
  const t0 = performance.now(), d = 1400;
  (function step(t){ const p = Math.min((t - t0) / d, 1), v = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3)));
    el.textContent = v + (p < 1 ? "" : suf); if (p < 1) requestAnimationFrame(step); })(t0);
}), {threshold:.5});
$$("[data-count]").forEach(el => co.observe(el));

/* ─── 5 · Rotador de especialidades ─────────────────────────────────── */
$$("[data-rotate]").forEach(box => {
  const span = $("span", box);
  const words = () => (AF.lang === "en" ? box.dataset.rotateEn : box.dataset.rotate).split("|");
  const colors = (box.dataset.colors || "").split("|");
  let i = 0;
  const set = () => { span.textContent = words()[i]; box.style.setProperty("--c", colors[i % colors.length] || "var(--blue)"); };
  set(); document.addEventListener("af:lang", set);
  if (REDUCE) return;
  setInterval(() => {
    if (document.hidden) return;
    span.classList.add("out");
    setTimeout(() => { i = (i + 1) % words().length; set(); span.classList.remove("out"); }, 350);
  }, 2600);
});

/* ─── 6 · Red animada del hero (se pausa fuera de pantalla) ──────────── */
const cv = $("canvas.net");
if (cv && !REDUCE){
  const ctx = cv.getContext("2d"); let W, H, pts = [], run = false, raf;
  const cols = ["#93B4FF","#6BDDB0","#F4C866","#FF9A8C"];
  function size(){ const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d,0,0,d,0,0);
    const n = Math.round(Math.min(70, W * H / 16000)); pts = Array.from({length:n}, (_, i) => ({x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.28, vy:(Math.random()-.5)*.28, c:cols[i % 4]})); }
  function draw(){
    ctx.clearRect(0,0,W,H);
    for (const p of pts){ p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++){
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130){ ctx.strokeStyle = `rgba(147,180,255,${(1 - d / 130) * .22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const p of pts){ ctx.fillStyle = p.c; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
    if (run) raf = requestAnimationFrame(draw);
  }
  size(); addEventListener("resize", () => { size(); });
  new IntersectionObserver(es => { run = es[0].isIntersecting && !document.hidden; cancelAnimationFrame(raf); if (run) draw(); }).observe(cv);
}

/* ─── 7 · Retrato con inclinación ──────────────────────────────────── */
const por = $(".portrait");
if (por && FINE && !REDUCE){
  const f = $(".portrait-frame", por);
  por.addEventListener("pointermove", e => { const r = por.getBoundingClientRect(); f.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg"); f.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 10 + "deg"); });
  por.addEventListener("pointerleave", () => { f.style.setProperty("--ry","0deg"); f.style.setProperty("--rx","0deg"); });
}

/* ─── 8 · Pilares desplegables ─────────────────────────────────────── */
$$(".pillar-toggle").forEach(b => b.addEventListener("click", () => {
  const p = b.closest(".pillar"), o = !p.classList.contains("open");
  p.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o));
}));

/* ─── 9 · Pestañas genéricas (role=tablist) con teclado ─────────────── */
$$("[role=tablist]").forEach(list => {
  const tabs = $$("[role=tab]", list);
  const vertical = list.getAttribute("aria-orientation") === "vertical";
  function select(t, focus, silent){
    tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on; });
    if (focus) t.focus();
    const p = document.getElementById(t.getAttribute("aria-controls")); if (p) $$(".rev", p).forEach(r => r.classList.add("vista"));
    if (list.dataset.ev && !silent) AF.track(list.dataset.ev, {opcion: t.dataset.key || t.textContent.trim().slice(0,60)});
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { list.dataset.touched = "1"; select(t); });
    t.addEventListener("keydown", e => {
      const next = vertical ? ["ArrowDown","ArrowRight"] : ["ArrowRight","ArrowDown"], prev = vertical ? ["ArrowUp","ArrowLeft"] : ["ArrowLeft","ArrowUp"];
      let k = null;
      if (next.includes(e.key)) k = (i + 1) % tabs.length; else if (prev.includes(e.key)) k = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") k = 0; else if (e.key === "End") k = tabs.length - 1;
      if (k !== null){ e.preventDefault(); select(tabs[k], true); }
    });
  });
  AF["tabs_" + (list.id || "")] = select;
});

/* ─── 10 · Carriles horizontales ───────────────────────────────────── */
$$("[data-rail]").forEach(w => {
  const r = $(".rail", w) || $(".slides", w), prev = $("[data-prev]", w), next = $("[data-next]", w);
  const step = () => (r.firstElementChild ? r.firstElementChild.getBoundingClientRect().width + 18 : 300);
  const upd = () => { if (prev) prev.disabled = r.scrollLeft < 8; if (next) next.disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; };
  prev && prev.addEventListener("click", () => r.scrollBy({left:-step(), behavior: REDUCE ? "auto" : "smooth"}));
  next && next.addEventListener("click", () => r.scrollBy({left: step(), behavior: REDUCE ? "auto" : "smooth"}));
  r.addEventListener("scroll", () => requestAnimationFrame(upd), {passive:true}); addEventListener("resize", upd); upd();
  /* Slider: puntos */
  const dots = $(".dots", w);
  if (dots){
    const slides = [...r.children];
    dots.innerHTML = slides.map((s, i) => `<button type="button" aria-label="${i + 1} / ${slides.length}"></button>`).join("");
    const bs = $$("button", dots);
    bs.forEach((b, i) => b.addEventListener("click", () => r.scrollTo({left: slides[i].offsetLeft - r.offsetLeft, behavior: REDUCE ? "auto" : "smooth"})));
    const mark = () => { const i = Math.round(r.scrollLeft / r.clientWidth); bs.forEach((b, k) => b.setAttribute("aria-current", String(k === i))); };
    r.addEventListener("scroll", () => requestAnimationFrame(mark), {passive:true}); mark();
    r.addEventListener("keydown", e => { if (e.key === "ArrowRight") next.click(); if (e.key === "ArrowLeft") prev.click(); });
  }
});

/* ─── 11 · Acordeón (un elemento abierto a la vez) ─────────────────── */
$$("[data-acc]").forEach(acc => {
  const items = $$(".acc-item", acc);
  const set = (it, open) => { it.classList.toggle("open", open); const b = $(".acc-btn", it); b.setAttribute("aria-expanded", String(open)); $(".acc-body", it).inert = !open; };
  items.forEach(it => {
    set(it, it.classList.contains("open"));
    $(".acc-btn", it).addEventListener("click", () => {
      const o = !it.classList.contains("open");
      items.forEach(x => set(x, false)); set(it, o);
      if (o){ AF.track(acc.dataset.ev || "abrir_acordeon", {item: it.id || $(".acc-t", it).textContent.trim().slice(0,60)});
        if (!REDUCE) setTimeout(() => { const t = it.getBoundingClientRect().top; if (t < 80 || t > innerHeight * .6) it.scrollIntoView({behavior:"smooth", block:"start"}); }, 380); }
    });
  });
  const h = location.hash.slice(1), target = h && document.getElementById(h);
  if (target && target.classList.contains("acc-item") && acc.contains(target)){ items.forEach(x => set(x, false)); set(target, true); }
});

/* ─── 12 · Filtros (portafolio, academia, recursos, herramientas, línea de tiempo) ─── */
$$("[data-filter]").forEach(box => {
  const scope = document.getElementById(box.dataset.filter);
  const items = $$("[data-cats]", scope);
  const btns = $$("[data-f]", box);
  const dim = box.dataset.mode === "dim";
  const search = box.dataset.search ? document.getElementById(box.dataset.search) : null;
  const empty = box.dataset.empty ? document.getElementById(box.dataset.empty) : null;
  const status = box.dataset.status ? document.getElementById(box.dataset.status) : null;
  let cur = "all", expanded = false;
  const limit = +(box.dataset.limit || 0);
  let more = null;
  if (limit && items.length > limit){
    more = document.createElement("button"); more.type = "button"; more.className = "btn btn--ink pf-more";
    scope.after(more);
    more.addEventListener("click", () => { expanded = true; apply(); AF.track("ver_todo_portafolio"); });
  }
  btns.forEach(b => { const n = b.dataset.f === "all" ? items.length : items.filter(i => i.dataset.cats.split(" ").includes(b.dataset.f)).length; const s = $(".n", b); if (s) s.textContent = n; });
  function apply(){
    const q = search ? search.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") : "";
    let shown = 0;
    const cap = (more && !expanded && cur === "all" && !q) ? limit : Infinity;
    items.forEach(it => {
      const okC = cur === "all" || it.dataset.cats.split(" ").includes(cur);
      const okQ = !q || it.textContent.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q);
      const ok = okC && okQ && shown < cap; if (ok) shown++;
      if (dim) it.classList.toggle("dim", !ok); else it.classList.toggle("hide", !ok);
    });
    btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === cur)));
    if (empty) empty.hidden = shown > 0;
    if (more){ more.hidden = cap === Infinity; more.textContent = AF.t(`Ver los ${items.length} trabajos`, `See all ${items.length} works`); }
    if (status) status.textContent = AF.t(`${shown} resultado${shown === 1 ? "" : "s"}`, `${shown} result${shown === 1 ? "" : "s"}`);
  }
  btns.forEach(b => b.addEventListener("click", () => { cur = b.dataset.f; apply(); AF.track("filtro", {seccion: box.dataset.filter, categoria: cur}); }));
  if (search) search.addEventListener("input", apply);
  document.addEventListener("af:lang", apply);
  const p = new URLSearchParams(location.search).get("f");
  if (p && btns.some(b => b.dataset.f === p) && box.dataset.url !== "no") cur = p;
  apply();
});

/* ─── 13 · Metodología (pasos) ─────────────────────────────────────── */
$$("[data-steps]").forEach(w => {
  const steps = $$(".step", w), fill = $(".fill", w), panels = $$(".step-panel", w);
  function go(i, focus){
    steps.forEach((s, k) => { s.setAttribute("aria-selected", String(k === i)); s.tabIndex = k === i ? 0 : -1; s.classList.toggle("done", k < i); });
    panels.forEach((p, k) => p.hidden = k !== i);
    if (fill) fill.style.width = (i / (steps.length - 1)) * 100 + "%";
    if (focus) steps[i].focus();
  }
  steps.forEach((s, i) => { s.addEventListener("click", () => go(i)); s.addEventListener("keydown", e => {
    if (e.key === "ArrowRight"){ e.preventDefault(); go(Math.min(i + 1, steps.length - 1), true); }
    if (e.key === "ArrowLeft"){ e.preventDefault(); go(Math.max(i - 1, 0), true); } }); });
  go(0);
});

/* ─── 14 · Modales: fichas (<template id="ficha-…">) y videos (data-yt) ── */
const modal = document.createElement("div");
modal.className = "modal"; modal.setAttribute("role","dialog"); modal.setAttribute("aria-modal","true"); modal.hidden = true;
modal.innerHTML = '<div class="modal-box"><button type="button" class="modal-close" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="modal-body"></div></div>';
document.body.appendChild(modal);
const mBox = $(".modal-box", modal), mBody = $(".modal-body", modal); let lastFocus = null, mHash = false;
function openModal(html, video, hash){
  lastFocus = document.activeElement;
  mBody.innerHTML = html; mBox.classList.toggle("modal-box--video", !!video);
  if (AF.lang === "en") $$("[data-en]", mBody).forEach(el => { el._es = el.innerHTML; el.innerHTML = el.dataset.en; });
  $(".modal-close", modal).setAttribute("aria-label", AF.t("Cerrar","Close"));
  modal.hidden = false; requestAnimationFrame(() => modal.classList.add("open"));
  document.body.style.overflow = "hidden";
  const h = $("h2", mBody); modal.setAttribute("aria-label", h ? h.textContent : "Video");
  $(".modal-close", modal).focus();
  if (hash){ mHash = true; try { history.replaceState(null, "", "#" + hash); } catch(e){} }
}
function closeModal(){
  modal.classList.remove("open"); document.body.style.overflow = "";
  setTimeout(() => { modal.hidden = true; mBody.innerHTML = ""; }, 250);
  if (mHash){ mHash = false; try { history.replaceState(null, "", location.pathname + location.search); } catch(e){} }
  if (lastFocus) lastFocus.focus();
}
AF.openModal = openModal;
modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".modal-close")) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });
modal.addEventListener("keydown", e => {
  if (e.key === "Tab"){ const f = $$("a,button,iframe,[tabindex]:not([tabindex='-1'])", mBox); if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } }
});
document.addEventListener("click", e => {
  const y = e.target.closest("[data-yt]");
  if (y && !(e.metaKey || e.ctrlKey || e.shiftKey)){
    e.preventDefault();
    openModal(`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(y.dataset.yt)}?autoplay=1&rel=0" title="${AF.t("Video","Video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`, true);
    AF.track("ver_video", {video_id: y.dataset.yt}); return;
  }
  const f = e.target.closest("[data-ficha]");
  if (f && !(e.metaKey || e.ctrlKey)){
    const t = document.getElementById("ficha-" + f.dataset.ficha); if (!t) return;
    e.preventDefault(); openModal(t.innerHTML, false, f.dataset.ficha);
    AF.track("ver_proyecto", {proyecto: f.dataset.ficha});
  }
});
function hashFicha(){ const h = location.hash.slice(1); const t = h && document.getElementById("ficha-" + h); if (t) openModal(t.innerHTML, false, h); }

/* ─── 15 · Logos en movimiento (clon accesible + pausa) ───────────── */
$$(".marquee-track").forEach(t => { const c = t.cloneNode(true); c.setAttribute("aria-hidden","true"); $$("img", c).forEach(i => i.alt = ""); t.append(...c.children); });
$$("[data-pause]").forEach(b => b.addEventListener("click", () => {
  const m = document.getElementById(b.dataset.pause), p = m.classList.toggle("paused");
  b.setAttribute("aria-pressed", String(p));
  b.textContent = p ? AF.t("Reanudar movimiento","Resume motion") : AF.t("Pausar movimiento","Pause motion");
}));

/* ─── 16 · Preferencias de analítica (sin banners invasivos) ─────── */
function consentLabel(){ let c = null; try { c = localStorage.getItem("af-consent"); } catch(e){}
  $$("[data-consent]").forEach(b => b.textContent = c === "denied" ? AF.t("Activar analítica","Enable analytics") : AF.t("Desactivar analítica","Disable analytics")); }
$$("[data-consent]").forEach(b => b.addEventListener("click", () => {
  let c = null; try { c = localStorage.getItem("af-consent"); } catch(e){}
  const v = c === "denied" ? "granted" : "denied";
  try { localStorage.setItem("af-consent", v); } catch(e){}
  if (window.gtag) gtag("consent","update",{analytics_storage: v});
  consentLabel();
  alertLive(v === "denied" ? AF.t("Analítica desactivada en este navegador.","Analytics disabled in this browser.") : AF.t("Analítica activada. Gracias.","Analytics enabled. Thank you."));
}));
document.addEventListener("af:lang", consentLabel);
const live = document.createElement("div"); live.className = "sr"; live.setAttribute("role","status"); document.body.appendChild(live);
function alertLive(t){ live.textContent = ""; setTimeout(() => live.textContent = t, 50); }
AF.say = alertLive;

/* ─── 17 · Asistente bilingüe (respuestas guiadas + texto libre; sin IA externa, no envía datos) ───
   Para editar: cada tema de INT tiene palabras clave (k), pregunta (q), respuesta (a),
   acciones (x: h = enlace interno, w = WhatsApp con texto, r = abrir reservas) y temas relacionados (rel). */
const ico = {
  wa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.4A10 10 0 1 0 12 2m0 1.8a8.2 8.2 0 1 1-4.4 15.1l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 0 1 12 3.8"/></svg>',
  go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};
const UI = {
  es:{t:"Asistente de Angela", s:"En línea · respuesta inmediata", foot:"Respuestas automáticas. Para una propuesta, Angela te responde por WhatsApp o correo.", label:"¿Te ayudo?", open:"Abrir asistente", close:"Cerrar asistente",
    ph:"Escribe tu pregunta…", inL:"Escribe tu pregunta", send:"Enviar", more:"Más temas", related:"También te puede servir", start:"Puedes preguntarme",
    hi:h => `${h < 12 ? "¡Buenos días!" : h < 19 ? "¡Buenas tardes!" : "¡Buenas noches!"} Soy el asistente de Angela Farfán.\n\nTe ayudo a encontrar lo que necesitas: <b>IA y productos digitales</b>, <b>gestión de proyectos</b>, <b>educación</b>, <b>comunicación</b> o su <b>escritura</b>. Elige un tema o escríbeme.`,
    miss:"No tengo una respuesta exacta para eso, pero Angela sí. Te dejo tu pregunta lista para enviarla por WhatsApp.", missBtn:"Enviar mi pregunta a Angela",
    missMsg:q => `Hola Angela, vengo de tu web. Mi consulta: ${q}`, langNote:"Conversation switched to English.",
    teaser:"¡Hola! ¿Buscas algo en particular? Te ayudo en segundos.", tGo:"Preguntar", tX:"Cerrar"},
  en:{t:"Angela’s assistant", s:"Online · instant answers", foot:"Automated answers. For a proposal, Angela replies on WhatsApp or email.", label:"Can I help?", open:"Open assistant", close:"Close assistant",
    ph:"Type your question…", inL:"Type your question", send:"Send", more:"More topics", related:"You might also want", start:"You can ask me",
    hi:h => `${h < 12 ? "Good morning!" : h < 19 ? "Good afternoon!" : "Good evening!"} I’m Angela Farfán’s assistant.\n\nI’ll help you find what you need: <b>AI & digital products</b>, <b>project management</b>, <b>education</b>, <b>communication</b> or her <b>writing</b>. Pick a topic or type to me.`,
    miss:"I don’t have an exact answer for that, but Angela does. Here’s your question ready to send on WhatsApp.", missBtn:"Send my question to Angela",
    missMsg:q => `Hi Angela, I'm coming from your website. My question: ${q}`, langNote:"Conversación cambiada a español.",
    teaser:"Hi! Looking for something in particular? I can help in seconds.", tGo:"Ask", tX:"Close"}
};
const INT = [
 {id:"about", k:["quien","angela","que haces","a que te dedicas","perfil","sobre ti","who","what do you do","about"],
  q:{es:"¿Qué hace Angela?", en:"What does Angela do?"},
  a:{es:"Angela es <b>AI Product Manager y consultora en innovación digital</b>. Detecta necesidades, diseña soluciones y productos digitales con IA, gestiona proyectos y coordina a los equipos que los construyen.\n\nSuma más de ocho años en educación superior, formación de periodista y una faceta de escritora.", en:"Angela is an <b>AI Product Manager and digital innovation consultant</b>. She spots needs, designs AI-powered solutions and digital products, manages projects and coordinates the teams that build them.\n\nShe brings 8+ years in higher education, a journalism background and a writer’s side."},
  x:[{t:{es:"Conocer a Angela",en:"About Angela"},h:"sobre-mi.html"},{t:{es:"Ver soluciones",en:"See solutions"},h:"soluciones.html"}], rel:["ia","producto","cv"]},
 {id:"ia", k:["ia","inteligencia artificial","ai","chatbot","chat bot","gpt","chatgpt","asistente virtual","agente","artificial intelligence","agent"],
  q:{es:"Quiero usar IA en mi empresa", en:"I want to use AI in my business"},
  a:{es:"¡Buena decisión! Angela empieza por un <b>diagnóstico</b>: dónde la IA genera valor real en tu organización. Luego diseña asistentes, chatbots o flujos con IA, define lineamientos de uso y capacita a tu equipo.\n\nSi hace falta integrarlo con tus sistemas, lo gestiona con desarrolladores aliados.", en:"Great call! Angela starts with an <b>assessment</b>: where AI creates real value in your organization. Then she designs assistants, chatbots or AI workflows, sets usage guidelines and trains your team.\n\nIf it needs integrating with your systems, she manages it with partner developers."},
  x:[{t:{es:"IA para negocios",en:"AI for business"},h:"soluciones.html#ia-negocios"},{t:{es:"Contarle mi caso",en:"Tell her my case"},w:{es:"Hola Angela, quiero implementar IA en mi empresa. Te cuento: ",en:"Hi Angela, I'd like to bring AI into my company. Here's my situation: "}}], rel:["automatizacion","capacitacion","precio"]},
 {id:"producto", k:["producto","app","aplicacion","mvp","prototipo","startup","idea","emprendimiento","lanzar","product","launch","prototype"],
  q:{es:"Tengo una idea de producto digital", en:"I have a digital product idea"},
  a:{es:"Angela acompaña tu producto <b>de la idea al MVP</b>: investigación de usuarios, requerimientos, funcionalidades, diseño funcional, prototipo y roadmap. Coordina al equipo técnico que lo construye.\n\nEjemplos reales: <b>SIQA</b> (EdTech con IA) y <b>Sienna</b> (gestión residencial).", en:"Angela takes your product <b>from idea to MVP</b>: user research, requirements, features, functional design, prototype and roadmap. She coordinates the technical team that builds it.\n\nReal examples: <b>SIQA</b> (AI EdTech) and <b>Sienna</b> (residential management)."},
  x:[{t:{es:"Ver proyectos",en:"See projects"},h:"proyectos.html"},{t:{es:"Contarle mi idea",en:"Tell her my idea"},w:{es:"Hola Angela, tengo una idea de producto digital: ",en:"Hi Angela, I have a digital product idea: "}}], rel:["siqa","plataforma","precio"]},
 {id:"automatizacion", k:["automat","proceso","flujo","dashboard","reporte","excel","manual","repetitiv","workflow","process","report","digitaliz"],
  q:{es:"Quiero automatizar procesos", en:"I want to automate processes"},
  a:{es:"Angela mapea tus procesos, diseña flujos, notificaciones, reportes y dashboards, y gestiona la implementación. Resultado: menos tareas repetitivas y más visibilidad para decidir.", en:"Angela maps your processes, designs workflows, notifications, reports and dashboards, and manages the rollout. The result: fewer repetitive tasks and more visibility to decide."},
  x:[{t:{es:"Ver automatización",en:"See automation"},h:"soluciones.html#automatizacion"},{t:{es:"Contarle mi proceso",en:"Tell her my process"},w:{es:"Hola Angela, quiero automatizar este proceso: ",en:"Hi Angela, I'd like to automate this process: "}}], rel:["ia","plataforma","precio"]},
 {id:"plataforma", k:["plataforma","sistema","portal","pagina web","sitio web","software","intranet","platform","system","website","web"],
  q:{es:"Necesito una plataforma o sistema", en:"I need a platform or system"},
  a:{es:"Plataformas de gestión, portales, sistemas administrativos o educativos: Angela define roles, flujos y funcionalidades, arma el prototipo y <b>gestiona el desarrollo</b> con un equipo técnico aliado, por entregables.", en:"Management platforms, portals, admin or educational systems: Angela defines roles, flows and features, builds the prototype and <b>manages development</b> with a partner technical team, deliverable by deliverable."},
  x:[{t:{es:"Ver plataformas",en:"See platforms"},h:"soluciones.html#plataformas"},{t:{es:"Caso Sienna",en:"Sienna case"},h:"proyectos.html#sienna"}], rel:["producto","sienna","precio"]},
 {id:"gestion", k:["proyecto","gestion","pmi","cronograma","gestionar","coordinar","equipo","project","management","manage","schedule"],
  q:{es:"Necesito gestionar un proyecto", en:"I need a project managed"},
  a:{es:"Angela dirige proyectos educativos desde 2017 y hoy también tecnológicos: planificación, equipos, indicadores, riesgos, calidad y cierre documentado, con <b>enfoque PMI</b> (Project Management Ready®).", en:"Angela has led educational projects since 2017 and now tech projects too: planning, teams, KPIs, risks, quality and documented closure, with a <b>PMI approach</b> (Project Management Ready®)."},
  x:[{t:{es:"Ver gestión de proyectos",en:"See project management"},h:"soluciones.html#gestion"}], rel:["precio","cv","reunion"]},
 {id:"educacion", k:["docente","profesor","instruccional","e-learning","elearning","virtual","sunedu","sineace","silabo","rubrica","universidad","instituto","colegio","lms","moodle","teacher","instructional","university","syllabus"],
  q:{es:"Soy docente o institución educativa", en:"I’m a teacher or school"},
  a:{es:"Es su terreno de origen: más de ocho años en educación superior. <b>Diseño instruccional</b> y curricular, cursos virtuales, materiales, control de calidad en el LMS y evidencia para SUNEDU y SINEACE, además de capacitación docente.", en:"It’s her home turf: 8+ years in higher education. <b>Instructional</b> and curriculum design, online courses, materials, LMS quality control and evidence for SUNEDU and SINEACE, plus faculty training."},
  x:[{t:{es:"Servicios educativos",en:"Education services"},h:"soluciones.html#educacion"},{t:{es:"Ver ejemplos",en:"See examples"},h:"portafolio.html?f=diseno"}], rel:["capacitacion","siqa","precio"]},
 {id:"capacitacion", k:["taller","capacit","formacion","curso","webinar","conferencia","charla","ponencia","academia","training","workshop","talk","keynote","course"],
  q:{es:"Quiero capacitar a mi equipo", en:"I want to train my team"},
  a:{es:"Hay opciones para cada necesidad:\n• Conferencia: 45–60 min\n• Taller práctico: 2–4 h\n• Programa por etapas: 8–40 h\n• Mentorías y asesorías\n\nTemas: IA aplicada, productividad digital, gestión de proyectos, diseño instruccional, marketing y más. Virtual o presencial.", en:"There’s an option for every need:\n• Keynote: 45–60 min\n• Hands-on workshop: 2–4 h\n• Staged programme: 8–40 h\n• Mentoring and advisory\n\nTopics: applied AI, digital productivity, project management, instructional design, marketing and more. Online or in person."},
  x:[{t:{es:"Ver Academia",en:"See Academy"},h:"academia.html"},{t:{es:"Pedir un programa",en:"Request a programme"},w:{es:"Hola Angela, quiero una capacitación para mi equipo sobre ",en:"Hi Angela, I'd like a training for my team on "}}], rel:["ia","precio","extranjero"]},
 {id:"comunicacion", k:["comunicacion","marketing","redes","contenido","storytelling","periodis","prensa","campana","marca","social media","content","communication","brand","ads"],
  q:{es:"Necesito comunicación o marketing", en:"I need communication or marketing"},
  a:{es:"Angela es periodista y fue productora de TV: estrategia de comunicación, contenidos, comunicación de productos, storytelling, redes y campañas (Meta y TikTok Ads).", en:"Angela is a journalist and former TV producer: communication strategy, content, product communication, storytelling, social media and campaigns (Meta and TikTok Ads)."},
  x:[{t:{es:"Ver comunicación",en:"See communication"},h:"soluciones.html#comunicacion"},{t:{es:"Ver ejemplos",en:"See examples"},h:"portafolio.html?f=prensa"}], rel:["precio","escritura","reunion"]},
 {id:"precio", k:["precio","cuesta","cuanto","costo","tarifa","cotiz","presupuesto","barato","price","cost","how much","quote","budget","fee","rate"],
  q:{es:"¿Cuánto cuesta?", en:"How much does it cost?"},
  a:{es:"No hay precio de lista: cada servicio se <b>cotiza según alcance, duración y modalidad</b>. Le cuentas tu caso y recibes una propuesta escrita, en soles o dólares. ¡La primera conversación es gratis!", en:"There’s no list price: each service is <b>quoted by scope, duration and format</b>. Share your case and get a written proposal in soles or US dollars. The first conversation is free!"},
  x:[{t:{es:"Solicitar cotización",en:"Request a quote"},h:"contacto.html?tipo=cotizacion#formulario"},{t:{es:"Reunión gratis",en:"Free meeting"},r:"gratis"}], rel:["contratar","extranjero","reunion"]},
 {id:"contratar", k:["contratar","contrato","pago","pagar","yape","plin","transferencia","paypal","factura","recibo","hire","pay","payment","invoice"],
  q:{es:"¿Cómo contrato y pago?", en:"How do I hire and pay?"},
  a:{es:"Es simple:\n<b>1.</b> Le cuentas tu necesidad.\n<b>2.</b> Recibes una propuesta con alcance, plazos y precio.\n<b>3.</b> Coordinan el pago: Yape o transferencia en Perú; transferencia internacional o PayPal desde el exterior.\n<b>4.</b> ¡Empiezan!\n\nLos datos de pago se envían directamente, no se publican.", en:"It’s simple:\n<b>1.</b> Share your need.\n<b>2.</b> Get a proposal with scope, timeline and price.\n<b>3.</b> Arrange payment: Yape or bank transfer in Peru; international transfer or PayPal from abroad.\n<b>4.</b> Get started!\n\nPayment details are sent directly, never published."},
  x:[{t:{es:"Empezar por WhatsApp",en:"Start on WhatsApp"},w:{es:"Hola Angela, quiero contratar un servicio. Lo que necesito es ",en:"Hi Angela, I'd like to hire a service. What I need is "}}], rel:["precio","reunion","extranjero"]},
 {id:"extranjero", k:["extranjero","fuera del peru","otro pais","remoto","internacional","dolar","usd","zona horaria","abroad","outside peru","remote","international","country","timezone","time zone"],
  q:{es:"Estoy fuera del Perú", en:"I’m outside Peru"},
  a:{es:"¡Sin problema! El trabajo es <b>100 % remoto</b>, se coordina según tu zona horaria y se cotiza en dólares (transferencia internacional o PayPal).", en:"No problem! The work is <b>100% remote</b>, scheduled around your time zone and quoted in US dollars (international transfer or PayPal)."},
  x:[{t:{es:"Escribir desde el extranjero",en:"Message from abroad"},w:{es:"Hola Angela, te escribo desde fuera del Perú sobre ",en:"Hi Angela, I'm writing from outside Peru about "}}], rel:["idioma","precio","reunion"]},
 {id:"siqa", k:["siqa"],
  q:{es:"¿Qué es SIQA?", en:"What is SIQA?"},
  a:{es:"<b>SIQA</b> es la plataforma EdTech con IA que Angela cofundó: crea, analiza y asegura la calidad de materiales educativos (sílabos, rúbricas, planes de clase, bancos de preguntas…) dentro de la normativa (SUNEDU, SINEACE, ISO 21001). Ella lidera el producto.", en:"<b>SIQA</b> is the AI EdTech platform Angela co-founded: it creates, analyses and quality-assures teaching materials (syllabi, rubrics, lesson plans, question banks…) within the regulatory framework (SUNEDU, SINEACE, ISO 21001). She leads the product."},
  x:[{t:{es:"Ver caso SIQA",en:"SIQA case study"},h:"proyectos.html#siqa"}], rel:["producto","educacion","sienna"]},
 {id:"sienna", k:["sienna","edificio","condominio","residencial","junta","vecinos","building","condo","residential"],
  q:{es:"¿Qué es Sienna?", en:"What is Sienna?"},
  a:{es:"<b>Sienna</b> es una plataforma de gestión residencial en desarrollo: usuarios y roles, pagos y recibos, comunicados, actas, reservas de áreas comunes y notificaciones. Angela lidera el producto.", en:"<b>Sienna</b> is a residential management platform in development: users and roles, payments and receipts, announcements, minutes, common-area bookings and notifications. Angela leads the product."},
  x:[{t:{es:"Ver caso Sienna",en:"Sienna case study"},h:"proyectos.html#sienna"},{t:{es:"Pedir una demo",en:"Request a demo"},h:"contacto.html?motivo=plataforma#formulario"}], rel:["plataforma","producto","siqa"]},
 {id:"cv", k:["cv","curriculum","experiencia","trayectoria","estudios","maestria","magister","certific","titulo","resume","experience","background","degree","master","linkedin"],
  q:{es:"Ver su experiencia y CV", en:"See her experience and CV"},
  a:{es:"Magíster en Educación (E-learning, USMP), licenciada en Periodismo (Bausate y Meza), PMI Project Management Ready® y más certificaciones. Trayectoria en UPN, UTP, SISE, WeLearn, ARFE y Acción Emprendedora. Sus tres CV (corporativo, educativo y en inglés) están en «Sobre mí».", en:"Master’s in Education (e-learning, USMP), Bachelor’s in Journalism (Bausate y Meza), PMI Project Management Ready® and more certifications. Experience at UPN, UTP, SISE, WeLearn, ARFE and Acción Emprendedora. Her three CVs (corporate, education and English) are on the About page."},
  x:[{t:{es:"Ver CV",en:"See CV"},h:"sobre-mi.html#cv"},{t:{es:"Trayectoria",en:"Timeline"},h:"sobre-mi.html#trayectoria"}], rel:["about","gestion","reunion"]},
 {id:"escritura", k:["desencanto","poliamor","escrit","libro","relato","cuento","poesia","poema","wattpad","lectura","writing","book","stor","poetry","poem","read"],
  q:{es:"Sus libros y escritura", en:"Her books and writing"},
  a:{es:"Además de la tecnología, Angela escribe. <b>Desencanto</b> es su serie de relatos sobre amor, desamor, familia y autoaceptación; <b>Poliamor</b>, su poemario. Ambos se leen en Wattpad.", en:"Beyond tech, Angela writes. <b>Desencanto</b> is her story series about love, heartbreak, family and self-acceptance; <b>Poliamor</b> is her poetry collection. Both are on Wattpad (in Spanish)."},
  x:[{t:{es:"Entrar a Desencanto",en:"Enter Desencanto"},h:"desencanto.html"},{t:{es:"Escritura",en:"Writing"},h:"escritura.html"}], rel:["about","comunicacion"]},
 {id:"reunion", k:["reunion","agendar","agenda","cita","llamada","hablar","contacto","contactar","whatsapp","correo","email","telefono","numero","meet","meeting","call","book","contact","talk","phone"],
  q:{es:"Hablar con Angela", en:"Talk to Angela"},
  a:{es:"¡Encantada de conversar! Puedes <b>agendar una reunión gratuita de 20 minutos</b> por Google Meet, o escribirle por WhatsApp (+51 953 867 652) o al correo angelafarfane@gmail.com. Responde el mismo día.", en:"She’d love to talk! You can <b>book a free 20-minute meeting</b> on Google Meet, or message her on WhatsApp (+51 953 867 652) or email angelafarfane@gmail.com. She replies the same day."},
  x:[{t:{es:"Agendar reunión gratis",en:"Book a free meeting"},r:"gratis"},{t:{es:"WhatsApp",en:"WhatsApp"},w:{es:"Hola Angela, vengo de tu web y quiero conversar contigo.",en:"Hi Angela, I'm coming from your website and I'd like to talk."}}], rel:["precio","contratar"]},
 {id:"idioma", k:["ingles","english","idioma","language","espanol","spanish","bilingue","bilingual"],
  q:{es:"¿Trabaja en inglés?", en:"Does she work in English?"},
  a:{es:"Sí: atiende en <b>español e inglés</b>. Este asistente y toda la web también: usa el botón <b>ES/EN</b> de arriba.", en:"Yes: she works in <b>Spanish and English</b>. So do this assistant and the whole site: use the <b>ES/EN</b> switch above."},
  x:[], rel:["extranjero","reunion"]},
 {id:"hola", hidden:true, k:["hola","buenas","buenos dias","buenas tardes","hello","hi","hey","good morning","good afternoon"],
  q:{es:"Hola", en:"Hi"}, a:{es:"¡Hola! ¿En qué te ayudo hoy?", en:"Hi there! How can I help today?"}, x:[], rel:["about","ia","capacitacion","reunion"]},
 {id:"gracias", hidden:true, k:["gracias","genial","perfecto","excelente","thanks","thank you","great","perfect"],
  q:{es:"Gracias", en:"Thanks"}, a:{es:"¡Con gusto! Si quieres avanzar, Angela te responde hoy mismo.", en:"My pleasure! If you’d like to move forward, Angela will reply today."},
  x:[{t:{es:"Escribir a Angela",en:"Message Angela"},w:{es:"Hola Angela, vengo de tu web.",en:"Hi Angela, I'm coming from your website."}}], rel:["reunion"]}
];
const MAIN = ["about","ia","producto","capacitacion","precio","reunion"];
const norm = t => (" " + t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ+\s-]/g, " ").replace(/\s+/g, " ") + " ");
function detect(text){
  const t = norm(text); let best = null, score = 0;
  INT.forEach(it => {
    let s = 0;
    it.k.forEach(k => { const kk = norm(k).trim(); if (kk.length <= 3 ? t.includes(" " + kk + " ") : t.includes(kk)) s += kk.length > 4 ? 2 : 1; });
    if (s > score){ score = s; best = it; }
  });
  return best;
}
const bot = $("#bot"), botBtn = $("#botOpen");
if (bot && botBtn){
  const thread = $(".bot-thread", bot), opts = $(".bot-opts", bot), form = $(".bot-form", bot), input = $("#botIn");
  const L = () => AF.lang === "en" ? "en" : "es", U = () => UI[L()];
  const end = () => requestAnimationFrame(() => thread.scrollTop = thread.scrollHeight);
  const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const bubble = (cls, html) => { const d = document.createElement("div"); d.className = "bubble " + cls; d.innerHTML = html; thread.appendChild(d); end(); return d; };
  function acts(list){
    if (!list || !list.length) return;
    const box = document.createElement("div"); box.className = "bot-acts";
    list.forEach((c, i) => {
      const a = document.createElement("a");
      a.className = "bot-cta" + (c.w ? "" : i ? " bot-cta--ghost" : " bot-cta--blue");
      a.innerHTML = (c.w ? ico.wa : "") + esc(c.t[L()]) + (c.w ? "" : ico.go);
      if (c.w){ a.href = wa(typeof c.w === "string" ? c.w : c.w[L()]); a.target = "_blank"; a.rel = "noopener"; }
      else if (c.r){ a.href = "agenda.html?reserva=" + c.r + "#reservas"; a.dataset.ev = "clic_agendar"; }
      else a.href = c.h;
      box.appendChild(a);
    });
    thread.appendChild(box); end();
  }
  function chips(ids, label){
    opts.innerHTML = label ? `<span class="bot-chips-label">${esc(label)}</span>` : "";
    ids.forEach(id => { const it = INT.find(x => x.id === id); if (!it) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "bot-opt"; b.textContent = it.q[L()];
      b.addEventListener("click", () => ask(it.q[L()], it)); opts.appendChild(b); });
    if (label !== U().start || ids.length < INT.filter(x => !x.hidden).length){
      const m = document.createElement("button"); m.type = "button"; m.className = "bot-opt"; m.textContent = U().more + " +";
      m.addEventListener("click", () => chips(INT.filter(x => !x.hidden).map(x => x.id), U().start)); opts.appendChild(m);
    }
  }
  function reply(fn){ const ty = bubble("bubble--ai typing", "<i></i><i></i><i></i>"); setTimeout(() => { ty.remove(); fn(); }, REDUCE ? 0 : 520); }
  function ask(text, it){
    bubble("bubble--me", esc(text)); opts.innerHTML = "";
    const hit = it || detect(text);
    if (hit){
      reply(() => { bubble("bubble--ai", hit.a[L()]); acts(hit.x); chips(hit.rel, U().related); });
      AF.track("asistente_pregunta", {tema: hit.id, libre: it ? "no" : "si"});
    } else {
      reply(() => { bubble("bubble--ai", U().miss); acts([{t:{es:U().missBtn,en:U().missBtn}, w:U().missMsg(text)}]); chips(MAIN, U().related); });
      AF.track("asistente_sin_respuesta");
    }
  }
  function paintUI(){
    $("#botT").textContent = U().t; $("#botS").textContent = U().s; $(".bot-foot", bot).textContent = U().foot;
    $(".t", botBtn).textContent = U().label; botBtn.setAttribute("aria-label", U().open); $(".bot-close", bot).setAttribute("aria-label", U().close);
    input.placeholder = U().ph; $("#botInL").textContent = U().inL; $("button[type=submit]", form).setAttribute("aria-label", U().send);
    $$(".bot-lang button", bot).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.bl === L())));
  }
  function reset(note){
    thread.innerHTML = ""; paintUI();
    if (note) bubble("bubble--ai", note);
    bubble("bubble--ai", U().hi(new Date().getHours())); chips(MAIN, U().start);
  }
  const floaters = $(".floaters");
  function open(){
    hideTeaser(); bot.inert = false; bot.classList.add("open"); botBtn.setAttribute("aria-expanded","true"); floaters.style.visibility = "hidden";
    if (!thread.children.length) reset(); setTimeout(() => input.focus({preventScroll:true}), 250); AF.track("asistente_abrir");
  }
  function close(){ bot.classList.remove("open"); botBtn.setAttribute("aria-expanded","false"); floaters.style.visibility = ""; bot.inert = true; botBtn.focus(); }
  AF.openBot = open;
  botBtn.addEventListener("click", open);
  $(".bot-close", bot).addEventListener("click", close);
  bot.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  form.addEventListener("submit", e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ""; ask(v); });
  $$(".bot-lang button", bot).forEach(b => b.addEventListener("click", () => { if (b.dataset.bl !== L()) applyLang(b.dataset.bl); }));
  bot.inert = true;
  let lastLang = null;
  document.addEventListener("af:lang", () => { paintUI(); if (thread.children.length && lastLang && lastLang !== L()) reset(UI[lastLang].langNote); lastLang = L(); });
  /* Burbuja de bienvenida: una sola vez por sesión, se cierra sola */
  let teaser = null;
  function hideTeaser(){ if (teaser){ teaser.remove(); teaser = null; } }
  let seen = false; try { seen = sessionStorage.getItem("af-teaser") === "1"; } catch(e){}
  if (!seen && !location.pathname.includes("contacto")) setTimeout(() => {
    if (bot.classList.contains("open")) return;
    try { sessionStorage.setItem("af-teaser", "1"); } catch(e){}
    teaser = document.createElement("div"); teaser.className = "bot-teaser"; teaser.setAttribute("role","status");
    teaser.innerHTML = `${esc(U().teaser)}<button type="button" class="go">${esc(U().tGo)} →</button><button type="button" class="x" aria-label="${esc(U().tX)}">${ico.x}</button>`;
    $(".go", teaser).addEventListener("click", open); $(".x", teaser).addEventListener("click", hideTeaser);
    document.body.appendChild(teaser); setTimeout(hideTeaser, 12000);
  }, 9000);
}

/* ─── 18 · Formulario de contacto (envía por WhatsApp o correo; sin servidor) ─── */
const form = $("#contact-form");
if (form){
  const q = new URLSearchParams(location.search);
  const sel = $("#cf-motivo");
  if (q.get("motivo") && $(`option[value="${CSS.escape(q.get("motivo"))}"]`, sel)) sel.value = q.get("motivo");
  if (q.get("tipo") === "cotizacion") { const n = $("#cf-tipo"); if (n) n.value = "cotizacion"; }
  const notice = $("#cf-notice");
  const fields = $$("[data-req]", form);
  function validate(){
    let first = null;
    fields.forEach(i => {
      const f = i.closest(".field"), m = $(".msg", f), v = i.value.trim(); let msg = "";
      if (!v) msg = AF.t("Completa este campo.","Please fill in this field.");
      else if (i.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = AF.t("Ingresa un correo válido.","Enter a valid email address.");
      else if (i.type === "tel" && !(/^\+?[\d\s().-]{7,20}$/.test(v) && v.replace(/\D/g,"").length >= 7)) msg = AF.t("Ingresa un teléfono válido.","Enter a valid phone number.");
      f.classList.toggle("err", !!msg); m.textContent = msg; i.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msg && !first) first = i;
    });
    if (first){ first.focus(); notice.hidden = false; notice.className = "notice error"; notice.textContent = AF.t("Revisa los campos marcados.","Please check the highlighted fields."); return false; }
    return true;
  }
  form.addEventListener("input", e => { const f = e.target.closest(".field"); if (f){ f.classList.remove("err"); const m = $(".msg", f); if (m) m.textContent = ""; } });
  function message(){
    const v = id => ($("#" + id) || {value:""}).value.trim();
    const optText = s => s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : "";
    const tipo = v("cf-tipo") === "cotizacion" ? AF.t("Solicitud de cotización","Quote request") : AF.t("Consulta","Inquiry");
    const L = [AF.t(`Hola Angela, te escribo desde tu web. ${tipo}.`, `Hi Angela, I'm writing from your website. ${tipo}.`), "",
      `• ${AF.t("Nombre","Name")}: ${v("cf-nombre")}`];
    if (v("cf-org")) L.push(`• ${AF.t("Organización","Organization")}: ${v("cf-org")}`);
    L.push(`• ${AF.t("Correo","Email")}: ${v("cf-email")}`, `• ${AF.t("Teléfono","Phone")}: ${v("cf-tel")}`, `• ${AF.t("Servicio de interés","Service of interest")}: ${optText(sel)}`, `• ${AF.t("Necesidad","Need")}: ${v("cf-necesidad")}`);
    if (v("cf-presupuesto")) L.push(`• ${AF.t("Presupuesto estimado","Estimated budget")}: ${v("cf-presupuesto")}`);
    if (v("cf-fecha")) L.push(`• ${AF.t("Fecha estimada","Target date")}: ${v("cf-fecha")}`);
    return {text: L.join("\n"), subject: `${tipo} · ${optText(sel)} · ${v("cf-nombre")}`};
  }
  function send(via){
    if ($("#cf-web").value) return;            /* campo trampa anti-spam */
    if (!validate()) return;
    const m = message();
    const url = via === "wa" ? wa(m.text) : `mailto:${MAIL}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.text)}`;
    const a = document.createElement("a"); a.href = url; if (via === "wa"){ a.target = "_blank"; a.rel = "noopener"; }
    document.body.appendChild(a); a.click(); a.remove();
    notice.hidden = false; notice.className = "notice";
    notice.textContent = via === "wa" ? AF.t("Se abrió WhatsApp con tu mensaje listo. Solo tienes que enviarlo.","WhatsApp opened with your message ready. Just send it.") : AF.t("Se abrió tu aplicación de correo con el mensaje listo. Solo tienes que enviarlo.","Your email app opened with the message ready. Just send it.");
    AF.track($("#cf-tipo").value === "cotizacion" ? "solicitud_cotizacion" : "formulario_contacto", {via, servicio: sel.value});
  }
  $("#cf-wa").addEventListener("click", () => send("wa"));
  $("#cf-mail").addEventListener("click", () => send("mail"));
  form.addEventListener("submit", e => { e.preventDefault(); send("wa"); });
}

/* ─── 19 · Órbita de pilares (rota sola hasta que el visitante interactúa) y ticker ─── */
const orbit = $("[data-orbit]");
if (orbit){
  const list = $("[role=tablist]", orbit), tabs = $$("[role=tab]", orbit); let i = 0;
  const stop = () => { list.dataset.touched = "1"; };
  ["pointerdown","keydown","focusin"].forEach(ev => orbit.addEventListener(ev, stop));
  if (!REDUCE){
    setInterval(() => { if (list.dataset.touched || document.hidden) return; const r = orbit.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      i = (i + 1) % tabs.length; AF["tabs_" + list.id](tabs[i], false, true); }, 4200);
  }
}
$$(".ticker-track").forEach(t => { const c = t.cloneNode(true); [...c.children].forEach(x => { x.setAttribute("aria-hidden","true"); t.appendChild(x); }); });

/* ─── 20 · Foco de luz del hero y pausa de la órbita al tocar ─── */
const spot = $("[data-spot]");
if (spot && FINE && !REDUCE){
  spot.addEventListener("pointermove", e => { const r = spot.getBoundingClientRect(); spot.style.setProperty("--mx", (e.clientX - r.left) + "px"); spot.style.setProperty("--my", (e.clientY - r.top) + "px"); });
}
if (orbit){ orbit.addEventListener("pointerdown", () => orbit.classList.add("hold")); }

/* ─── Arranque ─────────────────────────────────────────────────────── */
let saved = null; try { saved = localStorage.getItem("af-lang"); } catch(e){}
const urlLang = new URLSearchParams(location.search).get("lang");
const start = (urlLang === "en" || urlLang === "es") ? urlLang : (saved || ((navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en"));
applyLang(start);
consentLabel();
hashFicha();
})();
