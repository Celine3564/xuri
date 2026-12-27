"use strict";
/* Correction des phrases, répétition espacée et série de jours. Aucun affichage ici. */

const FAMILLES = [
  "naiz zara da gara zarete dira","dut duzu du dugu duzue dute","ditut dituzu ditu ditugu dituzue dituzte",
  "nago zaude dago gaude zaudete daude","noa zoaz doa goaz zoazte doaz","nator zatoz dator gatoz zatozte datoz",
  "diot diozu dio diogu diozue diote","dizkiot dizkiozu dizkio dizkiogu dizkiozue dizkiote",
  "nintzen zinen zen ginen zineten ziren","zaitez ezazu itzazu"].map(f => f.split(" "));

const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mots = t => t.toLowerCase().replace(/[.,;:!?¿¡"«»]/g, " ").trim().split(/\s+/).filter(Boolean);

function lirePhrase([fr, eu, pieges]) {
  const fixe = eu.endsWith("!"); if (fixe) eu = eu.slice(0, -1);
  const s = { fr, fixe, g: [], v: null, a: null, ez: false, d: [], trou: -1 };
  for (const brut of eu.split(" ")) {
    const opt = brut.endsWith("?"), type = "=*".includes(brut[0]) ? brut[0] : "";
    const parts = brut.replace("?", "").slice(type ? 1 : 0).split("_");
    const w = parts.map(p => { if (p[0] === "#") { s.trou = s.d.length; p = p.slice(1); } if (type === "=" && s.trou < 0) s.aux = s.d.length; s.d.push(p); return p.toLowerCase(); });
    if (type === "=") { s.a = w; s.aux = s.d.length - 1; }
    else if (type === "*") s.v = w;
    else if (w[0] === "ez") s.ez = true;
    else s.g.push({ w, opt });
  }
  if (s.trou < 0) s.trou = s.aux;
  const cible = s.d[s.trou];
  if (pieges) s.pieges = pieges.split(",");
  else { const f = FAMILLES.find(x => x.includes(cible)) || []; s.pieges = melange(f.filter(x => x !== cible)).slice(0, 3); }
  s.d[0] = s.d[0][0].toUpperCase() + s.d[0].slice(1);
  s.texte = s.d.join(" ") + (fr.endsWith("?") ? "?" : ".");
  return s;
}

function distance(a, b) {
  let d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let e = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const f = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, e + (a[i - 1] !== b[j - 1] ? 1 : 0)); e = f; } }
  return d[b.length];
}
// 2 = exact ou variante, 1 = petite faute loin de la terminaison, 0 = autre mot
function pareil(t, w) {
  const l = [w, ...(SYN[w] || [])];
  if (l.includes(t)) return 2;
  return l.some(x => x.length > 5 && t.slice(-3) === x.slice(-3) && distance(t, x) === 1) ? 1 : 0;
}

function juger(txt, s) {
  const t = mots(txt), pris = new Set(); let faute = false;
  const cherche = (w, strict) => {
    for (const min of strict ? [2] : [2, 1])
      for (let i = 0; i + w.length <= t.length; i++) {
        const n = w.map((x, k) => pris.has(i + k) ? 0 : pareil(t[i + k], x));
        if (Math.min(...n) >= min) { w.forEach((_, k) => pris.add(i + k)); if (n.includes(1)) faute = true; return i; }
      }
    return -1;
  };
  const a = cherche(s.a, true); if (a < 0) return { ok: false, pb: "aux" };
  const v = s.v ? cherche(s.v) : -1; if (s.v && v < 0) return { ok: false, pb: "verbe" };
  let ez = -1; if (s.ez) { ez = cherche(["ez"], true); if (ez < 0) return { ok: false, pb: "ez" }; }
  for (const g of s.g) if (cherche(g.w) < 0 && !g.opt) return { ok: false };
  if (pris.size !== t.length) return { ok: false };
  let ordre;
  if (s.fixe) ordre = s.d.length === t.length && s.d.every((x, i) => pareil(t[i], x.toLowerCase()));
  else if (s.ez) ordre = a === ez + 1 && (!s.v || v > a);
  else if (s.v) ordre = a === v + s.v.length;
  else ordre = a > 0;
  return ordre ? { ok: true, faute } : { ok: false, pb: "ordre" };
}

function jugerMot(txt, m) {
  const t = mots(txt).join(" "), l = [m[0], ...(m[2] ? [m[2]] : []), ...(SYN[m[0]] || [])];
  return l.includes(t);
}

/* ---------- Mémoire ---------- */
const DELAIS = [1, 1, 3, 7, 16, 35];
const CLE = "xuri1";
const jour = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const NEUF = () => ({ v: 1, items: {}, faites: {}, jours: [], doutes: [], debut: false });
let E = NEUF(), stockageOk = true;

function valide(o) {
  return !!o && o.v === 1 && typeof o.items === "object" && o.items && typeof o.faites === "object" && o.faites && Array.isArray(o.jours) && Array.isArray(o.doutes)
    && Object.values(o.items).every(i => i && Number.isInteger(i.b) && i.b >= 0 && i.b < DELAIS.length && Number.isInteger(i.d));
}
function charger() { try { const o = JSON.parse(localStorage.getItem(CLE)); if (valide(o)) E = o; } catch { stockageOk = false; } }
function garder() { try { localStorage.setItem(CLE, JSON.stringify(E)); stockageOk = true; } catch { stockageOk = false; } }

// Toutes les leçons à plat, et les éléments à retenir (m = mot, p = phrase)
const LECONS = UNITES.flatMap((u, i) => u.l.map((l, j) => ({ ...l, id: `${i + 1}.${j + 1}`, u: i })));
const lecon = id => LECONS.find(l => l.id === id);
function element(id) {
  const [lid, k] = id.split("/"), l = lecon(lid), n = +k?.slice(1), x = l && (k[0] === "m" ? l.m[n] : l.ph[n]);
  return x ? { id, l, n, genre: k[0], x } : null;
}
const idsDe = l => [...l.m.map((_, i) => `${l.id}/m${i}`), ...l.ph.map((_, i) => `${l.id}/p${i}`)];

const duJour = new Set(); // éléments déjà notés pendant la séance en cours
function noter(id, ok) {
  const it = E.items[id] || { b: 0, d: 0 };
  if (!ok) it.b = 0;
  else if (!duJour.has(id)) it.b = Math.min(it.b + 1, DELAIS.length - 1);
  duJour.add(id);
  it.d = jour() + DELAIS[it.b];
  E.items[id] = it; garder();
}
const aRevoir = () => Object.keys(E.items).filter(id => E.items[id].d <= jour() && element(id)).sort((a, b) => E.items[a].d - E.items[b].d);
const prochaine = () => LECONS.find(l => !(l.id in E.faites));

function serie(jours = E.jours, auj = jour()) {
  const s = new Set(jours); let d = s.has(auj) ? auj : auj - 1, n = 0, manque = Infinity;
  for (;;) {
    if (s.has(d)) n++;
    else if (s.has(d - 1) && manque - d >= 7) manque = d;
    else return n;
    d--;
  }
}
