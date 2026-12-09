// ===== Motor del modelo Di Capra (sin DOM) =====
const HOURS = [4,5,6,7,8,9,10,11,12,13,14];
// Open-Meteo / ERA5, celda 4.675,-74.113. 5 dic. 2026 (seco) y sábados nov-dic 2016-2025.
const CLIMA = {
  obs:  { T:[12.5,12.1,11.5,12.7,15.1,17.7,19.8,21.2,22.5,22.6,21.0], G:[0,0,0,96,338,584,771,880,956,935,683] },
  seco: { T:[9.4,9.1,8.9,10.9,13.4,15.5,17.2,18.4,18.7,18.8,18.3], G:[0,0,1,81,284,511,678,794,814,785,653] },
  lluv: { T:[10.9,10.8,10.9,11.7,13.0,14.0,16.0,17.3,17.9,17.6,17.3], G:[0,0,1,50,143,279,531,638,699,640,578] },
  // probabilidad de que llueva (>=0,1 mm) en la hora, sábados nov-dic
  pll:  [0.12,0.12,0.11,0.09,0.10,0.12,0.28,0.34,0.44,0.57,0.57]
};

const ITEMS0 = [
  { id:"semi", n:"Queso semimadurado", c:"Semimad.", lleva:9, precio:24000, m:0.15, env:0.01, nev:0 },
  { id:"fres", n:"Queso fresco",       c:"Fresco",   lleva:9, precio:24000, m:0.15, env:0.01, nev:2 },
  { id:"g400", n:"Yogur griego 400 g", c:"Griego 400", lleva:5, precio:26000, m:0.40, env:0.30, nev:2 },
  { id:"g250", n:"Yogur griego 250 g", c:"Griego 250", lleva:3, precio:16500, m:0.25, env:0.20, nev:2 },
  { id:"b1l",  n:"Yogur bebible 1 L",  c:"Bebible 1 L", lleva:2, precio:33000, m:1.03, env:0.45, nev:1 },
  { id:"b220", n:"Yogur bebible 220 ml", c:"Bebible 220", lleva:8, precio:9000, m:0.23, env:0.20, nev:1 },
  { id:"k1l",  n:"Kéfir 1 L",          c:"Kéfir 1 L", lleva:6, precio:33000, m:1.03, env:0.45, nev:1 },
  { id:"k320", n:"Kéfir 320 ml",       c:"Kéfir 320", lleva:5, precio:13000, m:0.33, env:0.20, nev:1 }
];

// g: grupo, p: procedencia (med, est, dec, ext, lit, sup, ref), r: rango para incertidumbre
const PARAMS0 = [
  { id:"N0",  g:"med", l:"Arribos estimados 7:00–7:36", v:40, u:"personas", r:[30,50], p:"est", s:1 },
  { id:"A1",  g:"med", l:"Llegadas contadas 7:36–8:36", v:30, u:"personas", p:"med", s:1 },
  { id:"S1",  g:"med", l:"Salidas contadas 7:36–8:36",  v:15, u:"personas", p:"med", s:1 },
  { id:"Vo",  g:"med", l:"Visitas al puesto 7:32–11:40", v:9, u:"visitas", p:"med", s:1 },
  { id:"Co",  g:"med", l:"Visitas que compraron",        v:7, u:"visitas", p:"med", s:1 },
  { id:"NCo", g:"med", l:"Visitas que no compraron",     v:1, u:"visitas", p:"med", s:1 },
  { id:"mll", g:"mer", l:"Llegadas cuando llueve (fracción)", v:0.5, u:"×", r:[0.3,0.8], p:"sup", s:0.05 },
  { id:"mul", g:"mer", l:"Salidas cuando llueve (× tasa normal)", v:2, u:"×", r:[1,3], p:"sup", s:0.25 },
  { id:"kap", g:"pue", l:"Unidades extra por compra κ", v:0.5, u:"unid.", r:[0,1], p:"sup", s:0.1 },
  { id:"pnu", g:"pue", l:"Clientes nuevos (cuenta la historia)", v:0.25, u:"fracción", r:[0.1,0.5], p:"est", s:0.05 },
  { id:"dh1", g:"pue", l:"Atención cliente habitual: mínimo", v:1, u:"min", p:"est", s:0.5 },
  { id:"dh2", g:"pue", l:"Atención cliente habitual: máximo", v:4, u:"min", p:"dec", s:0.5 },
  { id:"dn1", g:"pue", l:"Atención cliente nuevo: mínimo", v:8, u:"min", p:"est", s:0.5 },
  { id:"dn2", g:"pue", l:"Atención cliente nuevo: máximo", v:16, u:"min", p:"est", s:0.5 },
  { id:"pac", g:"pue", l:"Paciencia en la fila", v:5, u:"min", r:[3,10], p:"sup", s:0.5 },
  { id:"pdg", g:"pue", l:"Visitas con degustación (abre nevera)", v:0.5, u:"fracción", p:"sup", s:0.05 },
  { id:"UA",  g:"nev", l:"Pérdida por paredes UA (por nevera)", v:1.0, u:"W/K", r:[0.5,1.5], p:"lit", s:0.1 },
  { id:"ice", g:"nev", l:"Hielo por nevera", v:3, u:"kg", r:[2,4], p:"sup", s:0.5 },
  { id:"Hh",  g:"nev", l:"Enfriamiento del hielo H", v:2, u:"W/K", r:[1,3], p:"sup", s:0.1 },
  { id:"T0",  g:"nev", l:"Temperatura al cargar en Tenjo", v:4, u:"°C", r:[2,6], p:"ref", s:0.5 },
  { id:"via", g:"nev", l:"Trayecto Tenjo–Bogotá (con tráfico)", v:60, u:"min", r:[45,90], p:"dec", s:5 },
  { id:"mon", g:"nev", l:"Montaje antes de las 7:00", v:30, u:"min", p:"sup", s:5 },
  { id:"alf", g:"nev", l:"Absorción solar de la nevera α", v:0.5, u:"—", r:[0.3,0.7], p:"lit", s:0.05 },
  { id:"fs",  g:"nev", l:"Sol que entra bajo la carpa f", v:0.1, u:"fracción", r:[0,0.3], p:"sup", s:0.05 },
  { id:"ho",  g:"nev", l:"Convección exterior h", v:15, u:"W/m²·K", r:[10,25], p:"lit", s:1 },
  { id:"Vai", g:"nev", l:"Aire interior de la nevera", v:40, u:"L", p:"sup", s:5 },
  { id:"phi", g:"nev", l:"Aire renovado por apertura", v:0.5, u:"fracción", p:"sup", s:0.05 },
  { id:"tab", g:"nev", l:"Tiempo abierta por apertura", v:20, u:"s", p:"sup", s:5 },
  { id:"Mnv", g:"nev", l:"Masa de la nevera vacía", v:3, u:"kg", p:"sup", s:0.5 },
  { id:"Tli", g:"nev", l:"Límite de conservación en nevera", v:6, u:"°C", p:"ref", s:0.5 },
  { id:"tau", g:"mes", l:"Tiempo de respuesta del queso τ", v:1.0, u:"h", r:[0.5,1.5], p:"sup", s:0.1 },
  { id:"alm", g:"mes", l:"Absorción solar en la mesa", v:0.5, u:"—", p:"sup", s:0.05 },
  { id:"Tlq", g:"mes", l:"Límite del semimadurado", v:8, u:"°C", p:"dec", s:0.5 }
];

function rngOf(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function poisson(R, l) {
  if (l <= 0) return 0;
  if (l > 30) { const z = Math.sqrt(-2 * Math.log(R() || 1e-12)) * Math.cos(2 * Math.PI * R()); return Math.max(0, Math.round(l + Math.sqrt(l) * z)); }
  const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1;
}
function gamma(R, a) {
  if (a < 1) return gamma(R, a + 1) * Math.pow(R(), 1 / a);
  const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) { let x, v; do { x = Math.sqrt(-2 * Math.log(R() || 1e-12)) * Math.cos(2 * Math.PI * R()); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = R(); if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
}
const beta = (R, a, b) => { const x = gamma(R, a); return x / (x + gamma(R, b)); };

// ---- calibración desde las mediciones ----
function odeN(l0, b, mu, t1) { // integra N de 0 a t1 (h), paso 1 min; devuelve arreglo por minuto
  const n = Math.round(t1 * 60), N = new Float64Array(n + 1); let x = 0;
  for (let i = 0; i < n; i++) { const t = i / 60; x += (l0 * Math.exp(-b * t) - mu * x) / 60; N[i + 1] = x; }
  return N;
}
const integ = (N, a, b) => { let s = 0; for (let i = Math.round(a * 60); i < Math.round(b * 60); i++) s += (N[i] + N[i + 1]) / 2 / 60; return s; };
const _cal = new Map();
function calibrar(N0, A1, S1, Vo) {
  const key = [N0, A1, S1, Vo].join("|"); if (_cal.has(key)) return _cal.get(key);
  const t0 = 0.6, t1 = 1.6, ratio = A1 / Math.max(N0, 1e-6);
  const g = b => b < 1e-6 ? (t1 - t0) / t0 : (Math.exp(-b * t0) - Math.exp(-b * t1)) / (1 - Math.exp(-b * t0));
  let lo = 0, hi = 20, b;
  if (ratio >= g(0)) b = 0; else { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(m) > ratio) lo = m; else hi = m; } b = (lo + hi) / 2; }
  const l0 = b < 1e-6 ? N0 / t0 : N0 * b / (1 - Math.exp(-b * t0));
  let mu = 0.3, N;
  for (let k = 0; k < 40; k++) { N = odeN(l0, b, mu, 4.7); const I = integ(N, t0, t1); mu = 0.5 * mu + 0.5 * (S1 / Math.max(I, 1e-6)); }
  N = odeN(l0, b, mu, 4.7);
  const th = Vo / Math.max(integ(N, 32 / 60, 280 / 60), 1e-6);
  const r = { l0, b, mu, th }; _cal.set(key, r); return r;
}

function climaEn(esc, tmin, lloviendo) { // tmin: minutos desde 7:00
  const h = 7 + tmin / 60, i = Math.min(Math.max(h - 4, 0), 10), k = Math.min(Math.floor(i), 9), f = i - k;
  const src = esc === "obs" ? CLIMA.obs : (lloviendo ? CLIMA.lluv : CLIMA.seco);
  return { T: src.T[k] * (1 - f) + src.T[k + 1] * f, G: src.G[k] * (1 - f) + src.G[k + 1] * f };
}

// ---- una jornada ----
// P: valores de parámetros (ya sorteados), items: inventario, o: {esc, suelo, w (pesos), thx (θ fijo opcional), log}
function jornada(R, P, items, o) {
  const cal = calibrar(P.N0, P.A1, P.S1, P.Vo);
  const th = o.thx != null ? o.thx : cal.th;
  const pc = beta(R, 1 + P.Co, 1 + P.NCo);
  const nI = items.length, I = items.map(it => it.lleva), w = o.w || items.map(it => it.lleva);
  const tS = -Math.round(P.via + P.mon), tE = 420;
  // lluvia: un sorteo; llueve en la hora h si U < P(h) (probabilidades crecientes -> la lluvia persiste)
  const U = R(); const llueveH = h => o.esc === "llu" ? h >= 10 : o.esc === "tip" ? U < CLIMA.pll[Math.min(Math.max(h - 4, 0), 10)] : false;
  // estado
  let nextId = 1; const pres = []; // ids presentes que no están en el puesto
  const enPuesto = new Set(); const fila = []; let srv = null;
  const T = [0, P.T0, P.T0], M = [0, P.ice, P.ice]; let Tq = P.T0, semiEnMesa = false;
  const ap = [0, 0, 0]; let flex = 0, lev = 0, elevadas = !o.suelo, yaLlovio = false;
  const r = { entraron: 0, visitas: 0, atendidos: 0, compraron: 0, abandonos: 0, espera: 0, nEsp: 0, ventas: 0, unid: 0, perdidas: 0,
    v_obs: 0, a_obs: 0, s_obs: 0, multi: 0, ocup: 0, sobreT: [0, 0, 0], Tmax: [0, -99, -99], sobreQ: 0, Tqmax: -99, llovio: false,
    agot: new Array(nI).fill(null), pc };
  const kg = [0, P.Mnv + P.ice, P.Mnv + P.ice];
  items.forEach(it => { const j = it.nev === 0 ? 2 : it.nev; kg[j] += it.lleva * (it.m + it.env); });
  r.kg = [kg[1], kg[2]];
  const ser = o.ser ? { tS, N: new Float32Array(tE + 1), inv: new Float32Array(tE + 1), T1: new Float32Array(tE - tS + 1), T2: new Float32Array(tE - tS + 1), Tq: new Float32Array(tE + 1), vis: new Float32Array(7) } : null;
  const log = o.log ? { tS, min: [] } : null;
  const abrir = (j, ev) => { if (j < 1) return; ap[j]++; if (!elevadas) flex++; if (ev) ev.push(["ap", j]); const c = climaEn(o.esc, tCur, llNow); const qa = (1.2 * 1.005 * P.Vai / 1000 * P.phi + 5 * 0.15 * P.tab / 1000) * (c.T - T[j]); T[j] += qa / capac(j); };
  const capac = j => { let C = 2; items.forEach((it, i) => { const jj = it.nev === 0 ? (semiEnMesa ? -1 : 2) : it.nev; if (jj === j) C += I[i] * (it.m * 3.8 + it.env * 0.84); }); return C; };
  let tCur = tS, llNow = false;
  for (let t = tS; t <= tE; t++) {
    tCur = t; const hora = Math.floor(7 + t / 60); llNow = t >= 0 && llueveH(hora);
    const ev = log ? [] : null;
    if (llNow && !yaLlovio) { yaLlovio = true; r.llovio = true; if (!elevadas) { lev += 2; elevadas = true; if (ev) ev.push(["lev"]); } }
    const c = climaEn(o.esc, t, llNow);
    const enViaje = t < -P.mon;
    const Tsa = enViaje ? c.T : c.T + P.alf * P.fs * c.G / P.ho;
    if (t === 0 && o.mesa) { semiEnMesa = true; Tq = T[2]; }
    for (const j of [1, 2]) {
      const C = capac(j), h = M[j] > 0 ? P.Hh * T[j] : 0;
      T[j] += (P.UA * (Tsa - T[j]) - h) * 0.06 / C;
      if (M[j] > 0) M[j] = Math.max(0, M[j] - Math.max(h, 0) * 0.06 / 334);
      if (t >= 0 && t < tE) { if (T[j] > P.Tli) r.sobreT[j]++; }
      if (t >= 0) r.Tmax[j] = Math.max(r.Tmax[j], T[j]);
    }
    if (ser) { ser.T1[t - tS] = T[1]; ser.T2[t - tS] = T[2]; }
    if (t < 0) { if (log) log.min.push({ t, ev, N: 0, T1: T[1], T2: T[2], Tq: null, ll: false, fila: 0, inv: I.slice() }); continue; }
    if (!semiEnMesa) { Tq = T[2]; r.Tqmax = Math.max(r.Tqmax, Tq); if (t < tE && Tq > P.Tlq) r.sobreQ++; }
    else { const Tm = c.T + P.alm * P.fs * c.G / P.ho; Tq += (Tm - Tq) / (P.tau * 60); if (t < tE && Tq > P.Tlq) r.sobreQ++; r.Tqmax = Math.max(r.Tqmax, Tq); }
    if (t < tE) {
      // salidas (no salen quienes están en el puesto)
      const q = 1 - Math.exp(-cal.mu * (llNow ? P.mul : 1) / 60);
      for (let k = pres.length - 1; k >= 0; k--) if (R() < q) { const id = pres[k]; pres[k] = pres[pres.length - 1]; pres.pop(); if (ev) ev.push(["sal", id]); if (t >= 36 && t < 96) r.s_obs++; }
      // llegadas
      const A = poisson(R, cal.l0 * Math.exp(-cal.b * t / 60) * (llNow ? P.mll : 1) / 60);
      for (let k = 0; k < A; k++) { const id = nextId++; pres.push(id); r.entraron++; if (ev) ev.push(["lle", id]); }
      if (t >= 36 && t < 96) r.a_obs += A;
      // visitas al puesto
      const Ntot = pres.length + enPuesto.size;
      const V = poisson(R, th * Ntot / 60);
      for (let k = 0; k < V && pres.length; k++) {
        const ix = Math.floor(R() * pres.length), id = pres[ix]; pres[ix] = pres[pres.length - 1]; pres.pop();
        const nuevo = R() < P.pnu; enPuesto.add(id); fila.push({ id, t, nuevo }); r.visitas++;
        if (t >= 32 && t < 280) r.v_obs++;
        if (ser) ser.vis[Math.min(6, Math.floor(t / 60))]++;
        if (ev) ev.push(["vis", id, nuevo]);
      }
      // abandonos por paciencia
      for (let k = fila.length - 1; k >= 0; k--) if (t - fila[k].t > P.pac) { const f = fila.splice(k, 1)[0]; enPuesto.delete(f.id); pres.push(f.id); r.abandonos++; if (ev) ev.push(["aba", f.id]); }
    }
    // fin de atención
    if (srv && t >= srv.fin) {
      const id = srv.id; let compra = R() < pc, got = [];
      if (compra) {
        r.compraron++; const K = 1 + poisson(R, P.kap); const usadas = new Set();
        for (let k = 0; k < K; k++) {
          let S = 0; for (let i = 0; i < nI; i++) if (I[i] > 0) S += w[i];
          if (S <= 0) { r.perdidas++; continue; }
          let x = R() * S, i = 0; for (; i < nI; i++) if (I[i] > 0) { x -= w[i]; if (x <= 0) break; }
          i = Math.min(i, nI - 1); I[i]--; r.unid++; r.ventas += items[i].precio; got.push(i);
          if (I[i] === 0) r.agot[i] = t;
          const j = items[i].nev || (semiEnMesa ? 0 : 2); if (j > 0) usadas.add(j);
        }
        usadas.forEach(j => abrir(j, ev));
      }
      enPuesto.delete(id); if (t < tE) pres.push(id); srv = null; if (ev) ev.push(["fin", id, compra, got]);
    }
    // inicio de atención
    if (!srv && fila.length && t < tE) {
      const f = fila.shift(); const d = f.nuevo ? P.dn1 + R() * (P.dn2 - P.dn1) : P.dh1 + R() * (P.dh2 - P.dh1);
      srv = { id: f.id, fin: t + Math.max(1, Math.round(d)) }; r.atendidos++; r.espera += t - f.t; r.nEsp++;
      if (R() < P.pdg) abrir(R() < 0.5 ? 1 : 2, ev);
      if (ev) ev.push(["ini", f.id]);
    }
    if (t < tE) { if (srv) r.ocup++; if ((srv ? 1 : 0) + fila.length >= 2) r.multi++; }
    if (ser) { ser.N[t] = pres.length + enPuesto.size; ser.inv[t] = I.reduce((a, b) => a + b, 0); ser.Tq[t] = Tq; }
    if (log) log.min.push({ t, ev, N: pres.length + enPuesto.size, T1: T[1], T2: T[2], Tq, ll: llNow, fila: fila.length, srv: srv ? srv.id : null, inv: I.slice(), ventas: r.ventas, comp: r.compraron, vis: r.visitas, ent: r.entraron, aba: r.abandonos, Ta: c.T });
  }
  r.sobra = I; r.ap = [ap[1], ap[2]]; r.flex = flex; r.lev = lev; r.esperaM = r.nEsp ? r.espera / r.nEsp : 0;
  r.sobraT = I.reduce((a, b) => a + b, 0);
  return { r, ser, log };
}

function sortear(R, base, incert) {
  const P = {}; PARAMS0.forEach(d => { P[d.id] = base[d.id]; });
  // el rango se desplaza con el valor elegido: [v - (v0 - r0), v + (r1 - v0)], sin bajar de 0
  if (incert) PARAMS0.forEach(d => { if (d.r) { const a = Math.max(0, base[d.id] - (d.v - d.r[0])), b = base[d.id] + (d.r[1] - d.v); P[d.id] = a + R() * (b - a); } });
  if (incert) P.N0 = Math.round(P.N0);
  return P;
}

if (typeof module !== "undefined") module.exports = { jornada, calibrar, sortear, rngOf, PARAMS0, ITEMS0, CLIMA, beta };
