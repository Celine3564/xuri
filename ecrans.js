"use strict";
/* Affichage : accueil, séance, test de départ, aide par photo, doutes, sauvegarde. */

const $ = s => document.querySelector(s), M = $("#m"), PI = $("#p"), H = $("#h");
const el = h => { const d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; };
const XURI = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M34 78v14M64 78v14" stroke="#20302b" stroke-width="7" stroke-linecap="round"/><path d="M22 74c-14-2-15-18-5-23-5-13 9-21 18-15 6-10 22-9 26 0 12-4 22 6 17 17 10 7 5 21-7 21-8 9-19 8-24 2-8 6-19 5-25-2z" fill="#fff" stroke="#20302b" stroke-width="3"/><ellipse cx="50" cy="52" rx="17" ry="20" fill="#20302b"/><circle cx="43" cy="48" r="4.5" fill="#fff"/><circle cx="57" cy="48" r="4.5" fill="#fff"/><circle cx="44" cy="49" r="2"/><circle cx="56" cy="49" r="2"/><path d="M44 61q6 5 12 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M27 31c2-17 45-20 49-3-12 7-37 9-49 3z" fill="#c8323c"/><path d="M52 16l2-7" stroke="#c8323c" stroke-width="4" stroke-linecap="round"/></svg>`;
const scene = t => `<div class="scene">${XURI}<div class="bulle">${t}</div></div>`;
const audio = u => `<a class="audio" href="${(ELK + UNITES[u].au[0]).replace(/&/g, "&amp;")}" target="_blank" rel="noopener noreferrer">Écouter l'accent du Nord, sur le site d'Elkar<br><b>${UNITES[u].au[1]}</b></a>`;

/* ---------- Navigation ---------- */
let S = null; // séance en cours
function page(html, seance) {
  H.hidden = !seance; PI.hidden = !seance; PI.className = "pied"; PI.innerHTML = "";
  M.className = seance ? "" : "page"; M.innerHTML = html; scrollTo(0, 0);
  $("h1")?.focus({ preventScroll: true });
}
const ouvrir = f => { if (history.state !== "p") history.pushState("p", ""); f(); };
addEventListener("popstate", () => { S = null; accueil(); });
const retour = () => history.state === "p" ? history.back() : accueil();
$("#quitter").onclick = retour;
const entete = t => `<div class="haut"><button class="retourb" onclick="retour()" aria-label="Retour à l'accueil">←</button></div><h1 tabindex="-1">${t}</h1>`;

function accueil() {
  if (!E.debut) return bienvenue();
  const auj = jour(), rev = aRevoir().length, suite = prochaine(), n = serie();
  const faiteAuj = Object.values(E.faites).includes(auj), seanceAuj = E.jours.includes(auj);
  const nouvelle = suite && !faiteAuj && rev <= 25;
  const quoi = nouvelle ? `${rev ? Math.min(rev, 8) + " révisions, puis : " : ""}${suite.t}` : rev ? `${Math.min(rev, 15)} révisions` : "Entraînement libre";
  const lundi = auj - (new Date().getDay() + 6) % 7;
  page(`<div class="haut"><strong>Xuri</strong>${n ? `<span class="serie">${n} jour${n > 1 ? "s" : ""} de suite</span>` : ""}</div>
  ${scene(seanceAuj ? `<span class="eu">Biziki ongi !</span> C'est fait pour aujourd'hui.` : `<span class="eu">Egun on !</span> Dix minutes de basque ?`)}
  <div class="semaine">${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map((j, i) => `<div class="${E.jours.includes(lundi + i) ? "fait " : ""}${lundi + i === auj ? "auj" : ""}">${j}<i></i></div>`).join("")}</div>
  ${stockageOk ? "" : `<p class="info">Ce navigateur n'enregistre pas la progression. Ouvre l'application depuis son adresse internet, hors navigation privée.</p>`}
  <button class="go" id="go">${seanceAuj ? "Continuer un peu" : "Séance du jour"}</button><p class="ref">${quoi}</p>
  <button class="sec" id="aide">Aide pour un exercice, avec une photo</button>
  <div>${UNITES.map((u, i) => `<h2>${u.t}</h2><p class="ref">${u.b}, ${u.p}</p>` + LECONS.filter(l => l.u === i).map(l => {
    const f = l.id in E.faites; return `<button class="lec ${f ? "faite" : l === suite ? "suite" : ""}" data-l="${l.id}"><span class="rond" aria-hidden="true">${f ? "✓" : ""}</span><span>${l.t}${f ? '<span hidden> (faite)</span>' : ""}</span></button>`; }).join("")).join("")}
  <p class="ref" style="margin-top:16px">La suite de Bakarka 2 s'ajoutera au rythme de son cours.</p></div>
  <div class="menu"><button class="sec" id="dou">Mes doutes (${E.doutes.length})</button><button class="sec" id="sau">Sauvegarder ma progression</button></div>`);
  $("#go").onclick = () => ouvrir(() => seance(nouvelle ? suite : null));
  $("#aide").onclick = () => ouvrir(aidePhoto); $("#dou").onclick = () => ouvrir(doutes); $("#sau").onclick = () => ouvrir(sauvegarde);
  M.querySelectorAll("[data-l]").forEach(b => b.onclick = () => ouvrir(() => seance(lecon(b.dataset.l))));
}

function bienvenue() {
  page(scene(`<span class="eu">Ongi etorri !</span> Moi, c'est Xuri.`) + `<h1 tabindex="-1">Dix minutes de basque par jour</h1>
  <p>On révise Bakarka 1, puis on avance dans Bakarka 2.</p><p>Un petit test de huit questions permet de passer ce que tu sais déjà. Tu retrouveras quand même ces leçons en révision.</p>
  <button class="go" id="t">Faire le test</button><button class="sec" id="d">Commencer au début</button><button class="sec" id="s">J'ai déjà une sauvegarde</button>`);
  $("#t").onclick = () => ouvrir(testDepart); $("#d").onclick = () => { E.debut = true; garder(); accueil(); }; $("#s").onclick = () => ouvrir(sauvegarde);
}

/* ---------- Séance ---------- */
const exoPhrase = (e, t) => ({ id: e.id, t, s: lirePhrase(e.x), r: e.l.r, mots: e.l.m });
const exoRevision = e => {
  const b = E.items[e.id]?.b ?? 1;
  if (e.genre === "m") return { id: e.id, t: b >= 3 ? "motEcrit" : "motChoix", m: e.x, l: e.l.m };
  return exoPhrase(e, b >= 3 ? "ecrire" : b === 2 ? "trou" : melange(["ordre", "trou", "erreur"])[0]);
};
// Pas de « trouver l'erreur » quand le mot à trouver se répète ou qu'il n'y a pas de piège
const sur = x => x.t === "erreur" && x.s.trou !== x.s.aux ? { ...x, t: "trou" } : x;

function seance(l) {
  duJour.clear();
  let rev = aRevoir().map(element);
  if (l) rev = rev.filter(e => e.l !== l).slice(0, 8);
  else { rev = rev.slice(0, 15);
    if (!rev.length) { const vus = Object.keys(E.items).map(element).filter(Boolean); rev = melange(vus).slice(0, 12); }
    if (!rev.length) l = prochaine() || LECONS[0]; }
  const f = rev.map(e => ({ p: "Réviser", ...sur(exoRevision(e)) }));
  if (l) {
    const P = i => element(`${l.id}/p${i}`), D = "Découvrir", C = "Construire", ids = idsDe(l).filter(i => i.includes("/m"));
    f.push({ p: D, t: "carte", q: l.t, h: l.n });
    f.push({ p: D, t: "carte", q: "Les mots du jour", h: `<table><tr><th>Basque</th><th>Français</th><th>Au Sud</th></tr>${l.m.map(m => `<tr><td class="eu">${m[0]}</td><td>${m[1]}</td><td>${m[2] || "pareil"}</td></tr>`).join("")}</table>` });
    for (let i = 0; i < l.m.length; i += l.m.length > 4 ? 3 : 4) f.push({ p: D, t: "paires", l: l.m.slice(i, i + (l.m.length > 4 ? 3 : 4)), ids: ids.slice(i, i + (l.m.length > 4 ? 3 : 4)) });
    ["ordre", "trou", "ordre", "trou", "erreur", "ordre"].forEach((t, i) => f.push({ p: C, ...sur(exoPhrase(P(i), t)) }));
    (l.mo || []).forEach(mo => f.splice(-6, 0, { p: D, t: "monter", mo, r: l.r }));
    melange([0, 1, 2, 3, 4, 5]).slice(0, 3).forEach(i => f.push({ p: C, ...exoPhrase(P(i), "ecrire") }));
  }
  lancer({ f, l });
}
function lancer(o) { S = { total: o.f.length, faits: 0, justes: 0, notes: 0, ratees: [], bons: [], ...o }; S.f = S.f.map(e => ({ e, n: 1 })); suivant(); }
function avance() { const v = Math.round(100 * S.faits / S.total); H.querySelector("i").style.width = v + "%"; $(".barre").setAttribute("aria-valuenow", v); }
function pied(txt, f, off) { PI.className = "pied"; PI.innerHTML = ""; const b = el(`<button class="go">${txt}</button>`); b.disabled = !!off; b.onclick = f; PI.append(b); return b; }

const TITRES = { monter: "Monte le verbe, pièce par pièce", ordre: "Remets la phrase en ordre", trou: "Complète la phrase", erreur: "Touche le mot qui ne va pas", ecrire: "Écris en basque", paires: "Associe les mots", motChoix: "Comment dit-on en basque ?", motEcrit: "Écris ce mot en basque" };
function suivant() {
  if (!S.f.length) return S.fin ? S.fin() : bilan();
  const { e, n } = S.f.shift();
  page(`<p class="phase">${n > 1 ? "On y revient" : e.p}</p><h1 tabindex="-1">${e.q || TITRES[e.t]}</h1>`, true);
  avance(); T[e.t](e, n);
}
const solution = e => e.s ? e.s.texte : e.mo ? e.mo[1].join("") : e.m[0];
function conclure(e, n, ok, msg) {
  M.querySelectorAll("button,input").forEach(b => b.disabled = true);
  if (n === 1) { S.notes++; if (ok) { S.justes++; S.bons.push(e.id); } else if (!S.ratees.includes(solution(e))) S.ratees.push(solution(e)); }
  if (!S.test && e.id) noter(e.id, ok);
  if (ok || S.test) S.faits++; else S.f.push({ e, n: n + 1 });
  avance();
  const b = pied("Continuer", suivant); PI.classList.add(ok ? "ok" : "non");
  const r = el(`<div class="retour"><b class="t">${ok ? melange(["Ongi !", "Biziki ongi !", "Bravo !"])[0] : "Pas tout à fait"}</b>${msg ? `<div>${msg}</div>` : ""}<div class="eu">${solution(e)}</div>${e.m ? (e.m[2] ? `<div>Au Sud : ${e.m[2]}</div>` : "") : `<div>${e.r}</div>`}</div>`);
  const txt = (e.s ? e.s.fr : e.mo ? e.mo[0] : e.m[1]) + " → " + solution(e), d = el(`<button class="lien">J'ai un doute</button>`);
  d.onclick = () => { if (!E.doutes.includes(txt)) E.doutes.push(txt); garder(); d.disabled = true; d.textContent = "Noté dans « Mes doutes »"; };
  PI.prepend(r); PI.append(d); b.focus({ preventScroll: true });
  if (ok) M.querySelector(".scene svg")?.classList.add("saute");
}
function options(liste, rep, fini) {
  let ch; const g = el(`<div class="liste" role="group"></div>`), b = pied("Vérifier", () => { const ok = ch.textContent === rep; if (!ok) ch.classList.add("ko"); fini(ok); }, true);
  melange(liste).forEach(o => { const c = el(`<button class="c" aria-pressed="false">${o}</button>`); c.onclick = () => { g.querySelectorAll(".c").forEach(k => { k.classList.remove("on"); k.setAttribute("aria-pressed", "false"); }); c.classList.add("on"); c.setAttribute("aria-pressed", "true"); ch = c; const t = $(".trou"); if (t) t.textContent = o; b.disabled = false; }; g.append(c); }); M.append(g);
}
function saisie(fini) {
  const i = el(`<input type="text" id="rep" aria-label="Ta réponse en basque" placeholder="Ta réponse" lang="eu" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`); M.append(i);
  const v = () => fini(i.value), b = pied("Vérifier", v, true);
  i.oninput = () => b.disabled = !i.value.trim(); i.onkeydown = k => { if (k.key === "Enter" && !b.disabled) { k.preventDefault(); v(); } };
}
function banque(liste, fini) {
  const r = el(`<div class="rang rep" role="group" aria-label="Ta réponse"></div>`), k = el(`<div class="rang" role="group" aria-label="Morceaux disponibles"></div>`);
  const b = pied("Vérifier", () => fini([...r.children].map(c => c.textContent)), true);
  melange(liste).forEach(o => { const c = el(`<button class="c">${o}</button>`);
    c.onclick = () => { const x = el(`<button class="c on">${o}</button>`); c.classList.add("vide"); c.disabled = true; x.onclick = () => { x.remove(); c.classList.remove("vide"); c.disabled = false; b.disabled = !r.children.length; }; r.append(x); b.disabled = false; }; k.append(c); });
  M.append(r, k);
}
const PB = { aux: "Regarde bien le verbe conjugué.", verbe: "Regarde bien la forme du verbe.", ez: "Il manque la négation.", ordre: "Les mots sont bons, mais l'ordre ne va pas." };
const T = {
  carte(e) { M.append(el(`<div>${e.h}</div>`)); pied("J'ai compris", () => { S.faits++; suivant(); }); },
  trou(e, n) { const { d, trou, fr } = e.s; M.append(el(scene(fr)), el(`<p class="phrase">${d.map((w, i) => i === trou ? '<span class="trou">&nbsp;</span>' : w).join(" ")}</p>`)); options([d[trou], ...e.s.pieges], d[trou], ok => conclure(e, n, ok)); },
  ordre(e, n) { M.append(el(scene(e.s.fr))); banque([...e.s.d, ...e.s.pieges.slice(0, 2)], r => { const j = juger(r.join(" "), e.s); conclure(e, n, j.ok, PB[j.pb]); }); },
  monter(e, n) { M.append(el(scene(e.mo[0]))); banque([...e.mo[1], ...e.mo[2]], r => conclure(e, n, r.join("|") === e.mo[1].join("|"))); },
  erreur(e, n) {
    M.append(el(scene(e.s.fr))); let ch; const g = el(`<div class="rang" role="group"></div>`), i0 = e.s.trou;
    const b = pied("Vérifier", () => { const ok = +ch.dataset.i === i0; if (!ok) ch.classList.add("ko"); conclure(e, n, ok); }, true);
    e.s.d.map((w, i) => i === i0 ? e.s.pieges[0] : w).forEach((w, i) => { const c = el(`<button class="c" data-i="${i}">${w}</button>`); c.onclick = () => { g.querySelectorAll(".c").forEach(k => k.classList.remove("on")); c.classList.add("on"); ch = c; b.disabled = false; }; g.append(c); });
    M.append(g);
  },
  ecrire(e, n) { M.append(el(scene(e.s.fr))); saisie(v => { const j = juger(v, e.s); conclure(e, n, j.ok, j.faute ? "C'est juste, attention à l'orthographe." : PB[j.pb]); }); },
  motChoix(e, n) { M.append(el(scene(e.m[1]))); options([e.m[0], ...melange(e.l.filter(m => m !== e.m)).slice(0, 3).map(m => m[0])], e.m[0], ok => conclure(e, n, ok)); },
  motEcrit(e, n) { M.append(el(scene(e.m[1]))); saisie(v => conclure(e, n, jugerMot(v, e.m))); },
  paires(e) {
    const g = el(`<div class="paires"></div>`), rates = new Set(); let s = null, reste = e.l.length;
    const b = pied("Continuer", () => { e.ids.forEach((id, i) => noter(id, !rates.has(e.l[i][0]))); S.faits++; suivant(); }, true);
    const mk = ([txt, id], cote) => { const c = el(`<button class="c">${txt}</button>`); c.onclick = () => {
      g.querySelectorAll(".ko").forEach(k => k.classList.remove("ko"));
      if (!s || s.cote === cote) { s?.c.classList.remove("on"); s = { c, id, cote }; c.classList.add("on"); return; }
      s.c.classList.remove("on");
      if (s.id === id) { [s.c, c].forEach(k => { k.classList.add("fini"); k.disabled = true; }); if (!--reste) { b.disabled = false; b.focus(); } }
      else { s.c.classList.add("ko"); c.classList.add("ko"); rates.add(s.id).add(id); }
      s = null; }; return c; };
    const A = melange(e.l.map(m => [m[0], m[0]])), B = melange(e.l.map(m => [m[1], m[0]]));
    A.forEach((a, i) => g.append(mk(a, 0), mk(B[i], 1))); M.append(g);
  }
};
function bilan() {
  const auj = jour(); if (!E.jours.includes(auj)) E.jours.push(auj);
  if (S.l && !(S.l.id in E.faites)) E.faites[S.l.id] = auj;
  garder(); const n = serie(), l = S.l;
  page(scene(`<span class="eu">Biziki ongi !</span> Séance terminée.`) + `<h1 tabindex="-1">${S.justes} réponse${S.justes > 1 ? "s" : ""} juste${S.justes > 1 ? "s" : ""} du premier coup sur ${S.notes}</h1>
  <p>${n} jour${n > 1 ? "s" : ""} de suite.</p>${S.ratees.length ? `<p>Ces réponses reviendront demain :</p><ul>${S.ratees.map(r => `<li class="eu">${r}</li>`).join("")}</ul>` : ""}${l ? audio(l.u) : ""}<button class="go" onclick="retour()">Terminer</button>`);
  M.querySelector(".scene svg").classList.add("saute"); S = null;
}

/* ---------- Test de départ : 2 questions par unité de Bakarka 1 ---------- */
function testDepart() {
  const ids = [1, 2, 3, 4].flatMap(u => [`${u}.1/p1`, `${u}.3/p2`]);
  lancer({ test: true, f: ids.map(id => ({ p: "Test de départ", ...exoPhrase(element(id), "trou") })), fin() {
    const su = [1, 2, 3, 4].filter(u => S.bons.filter(i => i.startsWith(u + ".")).length === 2), auj = jour();
    // Une leçon réussie au test est comptée hier, pour laisser une leçon neuve aujourd'hui
    LECONS.filter(l => su.includes(l.u + 1)).forEach(l => { E.faites[l.id] = auj - 1; idsDe(l).forEach((id, i) => { E.items[id] ??= { b: 2, d: auj + 1 + (i * 5 + l.u * 3) % 14 }; }); });
    E.debut = true; garder(); const s = prochaine();
    page(scene(`<span class="eu">Milesker !</span> Voilà ton point de départ.`) + `<h1 tabindex="-1">${S.justes} sur 8</h1><p>${su.length ? "Déjà solide : " + su.map(u => UNITES[u - 1].t.toLowerCase()).join(" ; ") + "." : "On reprend tranquillement les bases."}</p><p>Première leçon : <span class="eu">${s.t}</span></p><button class="go" onclick="retour()">Aller à l'accueil</button>`);
    S = null;
  } });
}

/* ---------- Aide par photo ---------- */
const CONSIGNE = `Tu es mon professeur de basque. Je t'envoie la photo d'un exercice (méthode Bakarka 1 ou 2). J'apprends le basque du Pays Basque nord et mes explications doivent être en français.
1. Recopie d'abord l'énoncé et mes réponses, et dis-moi ce que tu n'arrives pas à lire.
2. Ne donne pas la solution tout de suite. Explique la règle utile, puis donne-moi un indice par question.
3. Si j'ai déjà répondu, dis-moi quelles réponses sont justes. Pour les autres, montre où chercher (NOR, NORI, NORK, terminaison, auxiliaire) et laisse-moi réessayer.
4. Utilise les verbes du basque unifié, comme dans mon livre, et le vocabulaire du Nord quand il existe.
5. Si tu n'es pas sûr d'une forme, dis-le clairement : je demanderai à ma professeure.`;
function aidePhoto() {
  let photo = null, url = null;
  page(entete("Aide pour un exercice") + `<p>Prends ton exercice en photo, puis envoie-la à Claude. Il t'explique la règle et te donne des indices, sans faire l'exercice à ta place.</p>
  <label class="sec photo"><span id="lab">Choisir ou prendre une photo</span><input type="file" id="ph" accept="image/*"></label><div id="ap"></div>
  <button class="go" id="env" disabled>Copier la consigne et envoyer</button><p id="msg" role="status"></p>
  <p>La consigne est copiée automatiquement. Dans Claude, colle-la dans le message s'il est vide.</p>
  <p class="info">Il faut l'application Claude ou un compte sur claude.ai. Claude peut se tromper en basque : en cas de doute, demande à ta professeure.</p>
  <h2>Si le bouton ne marche pas</h2><p>Copie la consigne, puis ouvre Claude et ajoute ta photo.</p><textarea id="cons" readonly aria-label="Consigne pour Claude"></textarea>
  <button class="sec" id="cop">Copier la consigne</button><a class="sec" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Ouvrir Claude</a>`);
  $("#cons").value = CONSIGNE; const msg = t => $("#msg").textContent = t;
  const copier = async () => { try { await navigator.clipboard.writeText(CONSIGNE); return true; } catch { $("#cons").select(); return false; } };
  $("#cop").onclick = async () => msg(await copier() ? "Consigne copiée." : "Copie impossible : le texte est sélectionné, copie-le à la main.");
  $("#ph").onchange = ev => { photo = ev.target.files[0] || null; if (url) URL.revokeObjectURL(url); url = null; $("#ap").innerHTML = ""; $("#env").disabled = !photo;
    if (photo) { url = URL.createObjectURL(photo); const i = new Image(); i.src = url; i.alt = "Ta photo"; i.className = "apercu"; $("#ap").append(i); $("#lab").textContent = "Changer de photo"; } };
  $("#env").onclick = async () => {
    const envoi = { files: [photo], text: CONSIGNE };
    if (!navigator.canShare?.(envoi)) { const c = await copier(); return msg(c ? "Le partage n'est pas disponible ici. La consigne est copiée : ouvre Claude et ajoute la photo." : "Le partage n'est pas disponible ici. Copie la consigne ci-dessous."); }
    const c = copier(); // sans attendre : le partage exige un geste récent
    try { await navigator.share(envoi); msg((await c) ? "La consigne est aussi copiée, si besoin." : ""); } catch (x) { if (x.name !== "AbortError") msg("L'envoi n'a pas marché. Utilise la méthode ci-dessous."); }
  };
}

/* ---------- Doutes et sauvegarde ---------- */
function doutes() {
  page(entete("Mes doutes") + (E.doutes.length ? `<p>À montrer à ta professeure.</p><textarea id="t" readonly aria-label="Phrases à vérifier" style="min-height:240px"></textarea><button class="sec" id="v">Tout est vérifié, vider la liste</button>` : `<p>Aucun doute pour l'instant. Pendant un exercice, touche « J'ai un doute » pour garder une phrase ici.</p>`));
  if (!E.doutes.length) return;
  $("#t").value = E.doutes.join("\n"); let sur = false;
  $("#v").onclick = () => { if (!sur) { sur = true; $("#v").textContent = "Touche encore pour confirmer"; return; } E.doutes = []; garder(); doutes(); };
}
function sauvegarde() {
  page(entete("Sauvegarder ma progression") + `<p>La progression reste sur ce téléphone. Fais une copie de temps en temps, surtout avant de changer d'appareil.</p>
  <button class="go" id="ex">Télécharger ma sauvegarde</button><h2>Reprendre une sauvegarde</h2><p>Elle remplacera la progression de ce téléphone.</p>
  <label class="sec photo"><span>Choisir le fichier</span><input type="file" id="im" accept=".json,application/json"></label><p id="msg" role="status"></p>`);
  $("#ex").onclick = () => { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([JSON.stringify(E)], { type: "application/json" })); a.href = u; a.download = "sauvegarde-xuri.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4); $("#msg").textContent = "Sauvegarde créée."; };
  $("#im").onchange = async ev => { try { const o = JSON.parse(await ev.target.files[0].text()); if (!valide(o)) throw 0; o.doutes = o.doutes.map(String).slice(0, 500); E = o; garder(); $("#msg").textContent = "Progression reprise."; } catch { $("#msg").textContent = "Ce fichier n'est pas une sauvegarde de l'application."; } };
}

charger();
if (history.state === "p") history.replaceState(null, "");
accueil();
if ("serviceWorker" in navigator && isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
navigator.storage?.persist?.().catch(() => {});
