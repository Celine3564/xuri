"use strict";
// Changer ce numéro à chaque mise à jour de l'application
const VERSION = "xuri-2";
const FICHIERS = ["./", "index.html", "style.css", "lecons.js", "moteur.js", "ecrans.js", "manifest.webmanifest", "icone.svg", "icone-192.png", "icone-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("xuri-") && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
