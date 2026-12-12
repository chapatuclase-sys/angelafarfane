/* ==========================================================================
   Reservas (contacto.html) · versión adaptada del sistema anterior
   · Reunión gratuita (20 min): calendario de citas de Google (iframe). Google
     muestra la disponibilidad real, pide los datos y envía la invitación con Meet.
     Si cambias la cita, actualiza GCAL_URL y el src del iframe en contacto.
   · Asesoría personalizada / empresas e instituciones (pago): el visitante elige
     servicio, fecha y horario de preferencia y se abre WhatsApp con el mensaje.
     No bloquea el calendario ni confirma horarios hasta coordinar el pago.
   Botones de cualquier página: data-reserva="gratis|docente|instit" o
   contacto.html?reserva=docente#reservas
   ========================================================================== */
(function(){
  "use strict";
  const root = document.getElementById("reservas");
  if (!root || !window.AF) return;
  const AF = window.AF;
  const TZ = "America/Lima";
  const GCAL_URL = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0LhkpQPav7inSb1wv-7_H3gtjml1NjCBxBV8wvAnJMo6oEZInuSBRibUcfcDUld8A1QjUUkRzs?gv=true";
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];

  const RS = {
    es:{
      p2_gratis:"Elige tu horario", p2_docente:"Elige servicio, fecha y horario de preferencia", p2_instit:"Elige una fecha de preferencia",
      serv:["Asesoría puntual (1 h)","Mentoría uno a uno (paquete de 4 sesiones)","Consultoría en inteligencia artificial","Asesoría de producto digital","Revisión de proyecto o plan de trabajo","Asesoría en diseño instruccional","Otro o aún no lo sé"],
      dias:["L","M","X","J","V","S","D"], mes_ant:"Mes anterior", mes_sig:"Mes siguiente",
      h_docente:"Horario de preferencia", hint_docente:"Son horarios de preferencia, no disponibilidad confirmada. Se confirman al coordinar el pago.",
      sin_fecha:"Elige un día para ver los horarios.", flex:"Cualquier horario",
      tz_lima:"Horarios en hora de Lima (UTC−5).", tz_tuya:"Tu zona horaria: {z}.",
      tipoorg:["Empresa","Pyme o startup","Universidad","Instituto","Centro educativo","ONG o asociación","Organización pública","Otra organización"],
      req:"Completa este campo.", mail:"Ingresa un correo válido.", tel:"Ingresa un número de celular válido.",
      r_tipo:"Tipo", r_serv:"Servicio", r_dur:"Duración", r_mod:"Modalidad", r_fecha:"Fecha", r_hora:"Hora", r_precio:"Precio",
      r_tipo_gratis:"Reunión exploratoria", r_tipo_docente:"Asesoría personalizada", r_tipo_instit:"Empresas e instituciones",
      v_dur_gratis:"20 minutos", v_dur_pago:"A coordinar", v_mod_gratis:"Google Meet", v_mod_pago:"Se define por WhatsApp",
      v_precio_gratis:"Gratis", v_precio_pago:"Cotización por WhatsApp", pend:"Por elegir",
      nota_gratis:"Elige tu horario en el calendario y completa tus datos allí. Recibirás la confirmación de Google Calendar con el enlace de Meet en tu correo.",
      nota_docente:"Esto es una solicitud, no una reserva. Por WhatsApp coordinamos alcance, precio y pago (Yape o transferencia). La sesión se confirma al verificar el pago.",
      nota_instit:"Esto es una solicitud, no una reserva. Por WhatsApp coordinamos alcance, duración, cotización y condiciones.",
      cta_gratis:"Abrir el calendario en una pestaña nueva", cta_docente:"Solicitar horario y coordinar pago", cta_instit:"Coordinar por WhatsApp",
      priv_gratis:"Los horarios se muestran en tu zona horaria.", priv_pago:"No se confirma ni bloquea ningún horario hasta coordinar el pago.",
      falta_hora:"Elige un horario para continuar.", falta_fecha:"Elige una fecha para continuar.", falta_campos:"Revisa los campos marcados.",
      wa_abierto:"Se abrió WhatsApp con los datos de tu solicitud. Envía el mensaje para continuar.",
      m_hola_docente:"Hola Angela, quiero solicitar una asesoría o consultoría personalizada.", m_hola_instit:"Hola Angela, quiero coordinar una consultoría para mi organización.",
      m_serv:"Servicio", m_fecha:"Fecha preferida", m_hora:"Horario preferido", m_hora_local:"en mi zona", m_nombre:"Nombre", m_motivo:"Motivo de la consulta",
      m_org:"Organización", m_tipoorg:"Tipo de organización", m_nec:"Necesidad", m_contacto:"Contacto", m_correo:"Correo", m_cel:"Celular", m_cargo:"Cargo", m_empresa:"Empresa", m_tz:"Mi zona horaria", lima:"hora de Lima",
      m_cierre_docente:"Quedo atenta/o a tu respuesta para coordinar alcance, precio y pago.", m_cierre_instit:"Quedo atenta/o a tu respuesta para coordinar alcance, duración, cotización y condiciones."
    },
    en:{
      p2_gratis:"Choose your time", p2_docente:"Choose a service, preferred date and time", p2_instit:"Choose a preferred date",
      serv:["One-off advisory session (1 h)","One-to-one mentoring (4-session package)","AI consulting","Digital product advisory","Project or work-plan review","Instructional design advisory","Other / not sure yet"],
      dias:["M","T","W","T","F","S","S"], mes_ant:"Previous month", mes_sig:"Next month",
      h_docente:"Preferred time", hint_docente:"These are preferred times, not confirmed availability. They are confirmed once payment is arranged.",
      sin_fecha:"Pick a day to see the times.", flex:"Any time",
      tz_lima:"Times shown in Lima time (UTC−5).", tz_tuya:"Your time zone: {z}.",
      tipoorg:["Company","SME or startup","University","Institute","School or training centre","NGO or association","Public organization","Other organization"],
      req:"Please fill in this field.", mail:"Enter a valid email address.", tel:"Enter a valid mobile number.",
      r_tipo:"Type", r_serv:"Service", r_dur:"Duration", r_mod:"Format", r_fecha:"Date", r_hora:"Time", r_precio:"Price",
      r_tipo_gratis:"Exploratory meeting", r_tipo_docente:"Personalized advisory", r_tipo_instit:"Companies & institutions",
      v_dur_gratis:"20 minutes", v_dur_pago:"To be agreed", v_mod_gratis:"Google Meet", v_mod_pago:"Defined on WhatsApp",
      v_precio_gratis:"Free", v_precio_pago:"Quote on WhatsApp", pend:"To choose",
      nota_gratis:"Pick your time in the calendar and fill in your details there. You’ll get the Google Calendar confirmation with the Meet link by email.",
      nota_docente:"This is a request, not a booking. On WhatsApp we agree on scope, price and payment (Yape or bank transfer). The session is confirmed once payment is verified.",
      nota_instit:"This is a request, not a booking. On WhatsApp we agree on scope, duration, quote and terms.",
      cta_gratis:"Open the calendar in a new tab", cta_docente:"Request a time and arrange payment", cta_instit:"Arrange on WhatsApp",
      priv_gratis:"Times are shown in your time zone.", priv_pago:"No time slot is confirmed or blocked until payment is arranged.",
      falta_hora:"Pick a time to continue.", falta_fecha:"Pick a date to continue.", falta_campos:"Please check the highlighted fields.",
      wa_abierto:"WhatsApp opened with your request details. Send the message to continue.",
      m_hola_docente:"Hi Angela, I'd like to request a personalized advisory or consulting session.", m_hola_instit:"Hi Angela, I'd like to arrange consulting for my organization.",
      m_serv:"Service", m_fecha:"Preferred date", m_hora:"Preferred time", m_hora_local:"in my time zone", m_nombre:"Name", m_motivo:"Reason for the consultation",
      m_org:"Organization", m_tipoorg:"Type of organization", m_nec:"Need", m_contacto:"Contact", m_correo:"Email", m_cel:"Mobile", m_cargo:"Job title", m_empresa:"Company", m_tz:"My time zone", lima:"Lima time",
      m_cierre_docente:"I look forward to your reply to agree on scope, price and payment.", m_cierre_instit:"I look forward to your reply to agree on scope, duration, quote and terms."
    }
  };
  const L = () => AF.lang === "en" ? "en" : "es";
  const T = k => (RS[L()][k] !== undefined ? RS[L()][k] : RS.es[k]);
  const LOC = () => L() === "en" ? "en-US" : "es-PE";

  /* Fechas (las asesorías se piden en hora de Lima, UTC−5 sin horario de verano) */
  const TZL = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || TZ; } catch(e){ return TZ; } })();
  const fISO = new Intl.DateTimeFormat("en-CA", {timeZone:TZ, year:"numeric", month:"2-digit", day:"2-digit"});
  const pad = n => String(n).padStart(2, "0");
  const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const partes = s => s.split("-").map(Number);
  const sumarDias = (s, n) => { const [y,m,d] = partes(s); const t = new Date(Date.UTC(y, m-1, d+n)); return ymd(t.getUTCFullYear(), t.getUTCMonth()+1, t.getUTCDate()); };
  const limaInstante = (f, hhmm) => { const [y,m,d] = partes(f); const [h,mi] = hhmm.split(":").map(Number); return new Date(Date.UTC(y, m-1, d, h+5, mi)); };
  const fHora = (i, tz) => new Intl.DateTimeFormat(LOC(), {hour:"numeric", minute:"2-digit", timeZone:tz}).format(i);
  const fDia = (i, tz, o) => new Intl.DateTimeFormat(LOC(), Object.assign({timeZone:tz}, o)).format(i);
  const fechaLarga = f => fDia(limaInstante(f, "12:00"), TZ, {weekday:"long", day:"numeric", month:"long", year:"numeric"});
  const horaLima = i => fHora(i, TZ);
  const horaLocal = i => {
    if (TZL === TZ) return "";
    const a = horaLima(i), b = fHora(i, TZL);
    const dl = fISO.format(i), dz = new Intl.DateTimeFormat("en-CA", {timeZone:TZL, year:"numeric", month:"2-digit", day:"2-digit"}).format(i);
    if (a === b && dl === dz) return "";
    return dl !== dz ? fDia(i, TZL, {weekday:"short"}) + " " + b : b;
  };
  const ciudad = TZL.split("/").pop().replace(/_/g, " ");

  const hoy = fISO.format(new Date());
  const [hy, hm] = partes(hoy);
  const S = {tipo:"gratis", fecha:null, hora:null, y:hy, m:hm};
  const HORAS = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"];
  const pago = () => S.tipo !== "gratis";
  const minF = () => sumarDias(hoy, 1), maxF = () => sumarDias(hoy, 120);
  const mk = (y, m) => `${y}-${pad(m)}`;

  function textos(){
    const sel = $("#rsv-servicio"), i1 = sel.selectedIndex;
    sel.innerHTML = T("serv").map((s, i) => `<option value="${i}">${s}</option>`).join(""); sel.selectedIndex = i1 > -1 ? i1 : 0;
    const so = $("#rsv-tipoorg"), i2 = so.selectedIndex;
    so.innerHTML = T("tipoorg").map((s, i) => `<option value="${i}">${s}</option>`).join(""); so.selectedIndex = i2 > -1 ? i2 : 0;
    $("#rsv-week").innerHTML = T("dias").map(d => `<span>${d}</span>`).join("");
    $("#rsv-prev").setAttribute("aria-label", T("mes_ant")); $("#rsv-next").setAttribute("aria-label", T("mes_sig"));
  }
  function pintarCal(){
    const min = minF(), max = maxF(), y = S.y, m = S.m;
    const nm = new Intl.DateTimeFormat(LOC(), {month:"long", year:"numeric", timeZone:"UTC"}).format(new Date(Date.UTC(y, m-1, 15, 12)));
    $("#rsv-month").textContent = nm.charAt(0).toUpperCase() + nm.slice(1);
    const off = (new Date(Date.UTC(y, m-1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m, 0)).getUTCDate();
    let h = ""; for (let i = 0; i < off; i++) h += "<span></span>";
    for (let d = 1; d <= n; d++){ const f = ymd(y, m, d), out = f < min || f > max;
      h += `<button type="button" class="rsv-day${f === hoy ? " today" : ""}" data-f="${f}" aria-pressed="${S.fecha === f}" aria-label="${fechaLarga(f)}"${out ? " disabled" : ""}>${d}</button>`; }
    $("#rsv-days").innerHTML = h;
    $("#rsv-prev").disabled = mk(y, m) <= mk(...partes(min).slice(0, 2));
    $("#rsv-next").disabled = mk(y, m) >= mk(...partes(max).slice(0, 2));
  }
  const chip = (v, l, sub, on) => `<button type="button" class="rsv-hour" data-v="${v}" aria-pressed="${on}">${l}${sub ? `<small>${sub}</small>` : ""}</button>`;
  function pintarHoras(){
    const w = $("#rsv-hours"); $("#rsv-hh").textContent = T("h_docente"); $("#rsv-hint").textContent = T("hint_docente");
    $("#rsv-hcol").hidden = S.tipo !== "docente"; if (S.tipo !== "docente") return;
    if (!S.fecha){ w.innerHTML = `<div class="rsv-empty">${T("sin_fecha")}</div>`; return; }
    w.innerHTML = '<div class="rsv-hours">' + HORAS.map(hh => { const d = limaInstante(S.fecha, hh), l = horaLocal(d); return chip(hh, horaLima(d), l ? "≈ " + l : "", S.hora === hh); }).join("") + chip("flex", T("flex"), "", S.hora === "flex") + "</div>";
  }
  const inst = () => (!S.fecha || !S.hora || S.hora === "flex") ? null : limaInstante(S.fecha, S.hora);
  function txtHora(){ if (S.hora === "flex") return T("flex"); const d = inst(); if (!d) return ""; const l = horaLocal(d); return horaLima(d) + (l ? ` (≈ ${l})` : ""); }
  function pintarResumen(){
    const t = S.tipo, p = pago(), fila = (k, v, pend) => `<div><dt>${k}</dt><dd${pend ? ' class="pend"' : ""}>${v}</dd></div>`;
    let h = fila(T("r_tipo"), T("r_tipo_" + t));
    if (t === "docente") h += fila(T("r_serv"), T("serv")[$("#rsv-servicio").selectedIndex] || "");
    h += fila(T("r_dur"), T(p ? "v_dur_pago" : "v_dur_gratis")) + fila(T("r_mod"), T(p ? "v_mod_pago" : "v_mod_gratis")) + fila(T("r_precio"), T(p ? "v_precio_pago" : "v_precio_gratis"));
    if (p){ h += S.fecha ? fila(T("r_fecha"), fechaLarga(S.fecha)) : fila(T("r_fecha"), T("pend"), true);
      if (t === "docente") h += S.hora ? fila(T("r_hora"), txtHora()) : fila(T("r_hora"), T("pend"), true); }
    $("#rsv-dl").innerHTML = h; $("#rsv-note").textContent = T("nota_" + t); $("#rsv-priv").textContent = T(p ? "priv_pago" : "priv_gratis");
    const b = $("#rsv-cta"); b.textContent = T("cta_" + t); b.className = "btn " + (p ? "btn--wa" : "btn--primary");
  }
  function pintarTz(){ let s = T("tz_lima"); if (TZL !== TZ) s += " " + T("tz_tuya").replace("{z}", ciudad); $("#rsv-tz").textContent = s; $("#rsv-tz").hidden = !pago(); }
  function pintarCampos(){
    $$("#rsv-form [data-tipos]").forEach(c => { const on = c.dataset.tipos.split(" ").includes(S.tipo); c.hidden = !on; $$("input,select,textarea", c).forEach(i => i.disabled = !on); });
    const g = S.tipo === "gratis";
    $("#rsv-gcal").hidden = !g; $("#rsv-fh").hidden = g; $("#rsv-p3").hidden = g; $("#rsv-serv").hidden = S.tipo !== "docente";
    $("#rsv-fh").classList.toggle("rsv-fh--solo", S.tipo === "instit"); $("#rsv-p2t").textContent = T("p2_" + S.tipo);
    if (g){ const f = $("#rsv-gcal iframe"); if (f && !f.src) f.src = f.dataset.src; }
  }
  function pintarTipos(){ $$(".rsv-type").forEach(b => { const on = b.dataset.tipo === S.tipo; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }); }
  function pintar(){ pintarTipos(); pintarCampos(); pintarCal(); pintarHoras(); pintarResumen(); pintarTz(); }
  function aviso(msg, tipo){ const a = $("#rsv-alert"); if (!msg){ a.hidden = true; return; } a.className = "rsv-alert" + (tipo ? " " + tipo : ""); a.textContent = msg; a.hidden = false; }
  function elegir(t, foco){
    if (!["gratis","docente","instit"].includes(t)) t = "gratis";
    if (t !== S.tipo){ S.tipo = t; S.fecha = null; S.hora = null; aviso(""); const [y, m] = partes(minF()); S.y = y; S.m = m; }
    pintar(); if (foco) $(`.rsv-type[data-tipo="${t}"]`).focus();
  }
  function mover(d){ S.m += d; if (S.m > 12){ S.m = 1; S.y++; } if (S.m < 1){ S.m = 12; S.y--; } pintar(); }
  function validar(){
    let first = null;
    $$("#rsv-form .field").forEach(c => {
      c.classList.remove("err"); const e = $(".msg", c); if (e) e.textContent = "";
      const i = $("input,select,textarea", c); if (!i || i.disabled || !i.hasAttribute("data-rreq")) return;
      const v = i.value.trim(); let m = "";
      if (!v) m = T("req"); else if (i.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = T("mail");
      else if (i.type === "tel" && !(/^\+?[\d\s().-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7)) m = T("tel");
      if (m){ c.classList.add("err"); e.textContent = m; if (!first) first = i; }
    });
    if (first){ aviso(T("falta_campos"), "error"); first.focus(); return false; }
    if (!S.fecha){ aviso(T("falta_fecha"), "error"); return false; }
    if (S.tipo === "docente" && !S.hora){ aviso(T("falta_hora"), "error"); return false; }
    return true;
  }
  const val = id => ($("#" + id).value || "").trim();
  function mensaje(){
    const t = S.tipo, e = T, lin = [e(t === "docente" ? "m_hola_docente" : "m_hola_instit"), ""];
    if (t === "docente") lin.push(`• ${e("m_serv")}: ${RS[L()].serv[$("#rsv-servicio").selectedIndex]}`);
    if (t === "instit"){ lin.push(`• ${e("m_org")}: ${val("rsv-org")}`); lin.push(`• ${e("m_tipoorg")}: ${RS[L()].tipoorg[$("#rsv-tipoorg").selectedIndex]}`); }
    lin.push(`• ${e("m_fecha")}: ${fechaLarga(S.fecha)}`);
    if (t === "docente"){ if (S.hora === "flex") lin.push(`• ${e("m_hora")}: ${e("flex")}`); else { const d = inst(), l = horaLocal(d); lin.push(`• ${e("m_hora")}: ${horaLima(d)} (${e("lima")})` + (l ? ` · ${l} ${e("m_hora_local")}` : "")); } }
    lin.push(`• ${t === "instit" ? e("m_contacto") : e("m_nombre")}: ${(val("rsv-nombre") + " " + val("rsv-apellido")).trim()}`);
    lin.push(`• ${e("m_correo")}: ${val("rsv-email")}`, `• ${e("m_cel")}: ${val("rsv-cel")}`, `• ${e("m_cargo")}: ${val("rsv-cargo")}`);
    if (t === "docente" && val("rsv-empresa")) lin.push(`• ${e("m_empresa")}: ${val("rsv-empresa")}`);
    lin.push(`• ${t === "instit" ? e("m_nec") : e("m_motivo")}: ${t === "instit" ? val("rsv-necesidad") : val("rsv-motivo")}`);
    if (TZL !== TZ) lin.push(`• ${e("m_tz")}: ${TZL}`);
    lin.push("", e(t === "docente" ? "m_cierre_docente" : "m_cierre_instit"));
    return lin.join("\n");
  }
  function abrir(url){ const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; document.body.appendChild(a); a.click(); a.remove(); }
  function enviar(){
    aviso("");
    if (!pago()){ abrir(GCAL_URL); AF.track("reserva_reunion", {tipo:"gratis"}); return; }
    if (!validar()) return;
    abrir(AF.wa(mensaje())); aviso(T("wa_abierto")); AF.track("reserva_reunion", {tipo:S.tipo});
  }

  $$(".rsv-type").forEach(b => {
    b.addEventListener("click", () => elegir(b.dataset.tipo));
    b.addEventListener("keydown", e => { if (!["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"].includes(e.key)) return; e.preventDefault();
      const o = ["gratis","docente","instit"], i = o.indexOf(S.tipo); elegir(o[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : 2)) % 3], true); });
  });
  $("#rsv-prev").addEventListener("click", () => mover(-1)); $("#rsv-next").addEventListener("click", () => mover(1));
  $("#rsv-days").addEventListener("click", e => { const b = e.target.closest(".rsv-day"); if (!b || b.disabled) return; S.fecha = b.dataset.f; S.hora = null; aviso(""); pintar(); });
  $("#rsv-hours").addEventListener("click", e => { const b = e.target.closest(".rsv-hour"); if (!b) return; S.hora = b.dataset.v; aviso(""); pintarHoras(); pintarResumen(); });
  $("#rsv-servicio").addEventListener("change", pintarResumen);
  $("#rsv-cta").addEventListener("click", enviar);
  $("#rsv-form").addEventListener("submit", e => { e.preventDefault(); enviar(); });
  $("#rsv-form").addEventListener("input", e => { const c = e.target.closest(".field"); if (c){ c.classList.remove("err"); const x = $(".msg", c); if (x) x.textContent = ""; } });

  window.abrirReserva = function(tipo){
    elegir(tipo); root.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block:"start"});
    try { history.replaceState(null, "", location.pathname + "#reservas"); } catch(e){}
  };
  document.addEventListener("click", e => { const a = e.target.closest("[data-reserva]"); if (!a) return; e.preventDefault(); window.abrirReserva(a.dataset.reserva); });
  document.addEventListener("af:lang", () => { textos(); pintar(); });
  textos();
  elegir(new URLSearchParams(location.search).get("reserva") || "gratis");
})();
