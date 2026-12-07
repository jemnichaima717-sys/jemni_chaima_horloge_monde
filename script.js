/* =========================================================
   script.js — Horloge du monde
   Plan :
   1. Données (villes et réglages)
   2. Récupérer les éléments HTML
   3. Fonctions utilitaires (heure d'une ville, format)
   4. Construire le cadran (graduations + chiffres)
   5. Mettre à jour l'horloge (chaque 50 ms)
   6. Réglages (événements + sauvegarde)
   7. Démarrage
   ========================================================= */


/* ---------- 1. DONNÉES ---------- */

// Liste des villes : nom affiché + fuseau horaire (norme IANA)
const VILLES = [
  { nom: "Tunis",       fuseau: "Africa/Tunis" },
  { nom: "Paris",       fuseau: "Europe/Paris" },
  { nom: "Londres",     fuseau: "Europe/London" },
  { nom: "New York",    fuseau: "America/New_York" },
  { nom: "Los Angeles", fuseau: "America/Los_Angeles" },
  { nom: "Dubaï",       fuseau: "Asia/Dubai" },
  { nom: "Tokyo",       fuseau: "Asia/Tokyo" },
  { nom: "Sydney",      fuseau: "Australia/Sydney" }
];

const FUSEAU_REFERENCE = "Africa/Tunis";   // pour calculer le décalage
const CLE_SAUVEGARDE   = "horloge-reglages";

// Réglages par défaut (modifiés par l'utilisateur ensuite)
let reglages = {
  fuseau:  "Africa/Tunis",
  format24: true,
  fluide:   true,
  theme:    "mediterranee",
  accent:   null              // null = couleur du thème
};


/* ---------- 2. ÉLÉMENTS HTML ---------- */

const horloge         = document.getElementById("horloge");
const aiguilleHeures  = document.getElementById("aiguille-heures");
const aiguilleMinutes = document.getElementById("aiguille-minutes");
const aiguilleSecondes = document.getElementById("aiguille-secondes");

const texteNomVille = document.getElementById("nom-ville");
const texteDate     = document.getElementById("date-ville");
const texteHeure    = document.getElementById("heure-num");
const texteAmPm     = document.getElementById("ampm");
const texteJourNuit = document.getElementById("jour-nuit");
const texteDecalage = document.getElementById("decalage");

const choixVille   = document.getElementById("choix-ville");
const btn24h       = document.getElementById("btn-24h");
const btn12h       = document.getElementById("btn-12h");
const modeFluide   = document.getElementById("mode-fluide");
const choixCouleur = document.getElementById("choix-couleur");
const btnReset     = document.getElementById("btn-reset");
const listeVilles  = document.getElementById("liste-villes");


/* ---------- 3. FONCTIONS UTILITAIRES ---------- */

// On garde les formateurs en mémoire pour ne pas les recréer à chaque fois
const formateursHeure = {};
const formateursDate  = {};

// Donne { h, m, s } pour un fuseau donné
function lireHeure(date, fuseau) {
  if (!formateursHeure[fuseau]) {
    formateursHeure[fuseau] = new Intl.DateTimeFormat("en-GB", {
      timeZone: fuseau,
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hourCycle: "h23"           // heures de 0 à 23
    });
  }
  const parties = formateursHeure[fuseau].formatToParts(date);
  const valeur = (type) => Number(parties.find((p) => p.type === type).value);
  return { h: valeur("hour"), m: valeur("minute"), s: valeur("second") };
}

// Donne la date en français : "lundi 7 décembre"
function lireDate(date, fuseau) {
  if (!formateursDate[fuseau]) {
    formateursDate[fuseau] = new Intl.DateTimeFormat("fr-FR", {
      timeZone: fuseau,
      weekday: "long",
      day: "numeric",
      month: "long"
    });
  }
  return formateursDate[fuseau].format(date);
}

// 7 -> "07"
function deuxChiffres(nombre) {
  return String(nombre).padStart(2, "0");
}

// Écrit l'heure en texte selon le format choisi (24 h ou 12 h)
function formaterHeure(t) {
  if (reglages.format24) {
    return {
      texte: `${deuxChiffres(t.h)}:${deuxChiffres(t.m)}:${deuxChiffres(t.s)}`,
      ampm: ""
    };
  }
  const heure12 = t.h % 12 || 12;              // 0 -> 12, 13 -> 1
  return {
    texte: `${deuxChiffres(heure12)}:${deuxChiffres(t.m)}:${deuxChiffres(t.s)}`,
    ampm: t.h < 12 ? "AM" : "PM"
  };
}

// Décalage en heures entre une ville et Tunis, ex : "+1 h"
function calculerDecalage(maintenant, fuseau) {
  const a = lireHeure(maintenant, fuseau);
  const b = lireHeure(maintenant, FUSEAU_REFERENCE);
  let minutes = (a.h * 60 + a.m) - (b.h * 60 + b.m);

  // On ramène le résultat entre -12 h et +12 h
  if (minutes > 720)  minutes -= 1440;
  if (minutes < -720) minutes += 1440;

  if (minutes === 0) return "Même heure que Tunis";
  const heures = minutes / 60;
  const signe = heures > 0 ? "+" : "";
  return `${signe}${heures} h par rapport à Tunis`;
}

// Fait tourner une aiguille
function tourner(aiguille, angle) {
  aiguille.style.transform = `rotate(${angle}deg)`;
}

// Retrouve le nom d'une ville à partir de son fuseau
function nomDeLaVille(fuseau) {
  return VILLES.find((v) => v.fuseau === fuseau).nom;
}


/* ---------- 4. CONSTRUIRE LE CADRAN ---------- */

function construireCadran() {
  // 60 graduations (une par minute). Toutes les 5 -> trait d'heure.
  for (let i = 0; i < 60; i++) {
    const trait = document.createElement("div");
    trait.className = "graduation" + (i % 5 === 0 ? " heure" : "");
    trait.style.setProperty("--i", i);
    horloge.prepend(trait);
  }

  // 12 chiffres
  for (let n = 1; n <= 12; n++) {
    const boite = document.createElement("div");
    boite.className = "chiffre";
    boite.style.setProperty("--n", n);
    boite.innerHTML = `<span>${n}</span>`;
    horloge.prepend(boite);
  }
}

// Crée les boutons de la liste des villes + les options du <select>
function construireListeVilles() {
  VILLES.forEach((ville) => {
    // Option du menu déroulant
    const option = document.createElement("option");
    option.value = ville.fuseau;
    option.textContent = ville.nom;
    choixVille.appendChild(option);

    // Bouton dans la liste
    const li = document.createElement("li");
    li.innerHTML = `
      <button type="button" class="ville-bouton" data-fuseau="${ville.fuseau}">
        <span>${ville.nom}</span>
        <span class="heure-ville"></span>
      </button>`;
    listeVilles.appendChild(li);
  });
}


/* ---------- 5. METTRE À JOUR L'HORLOGE ---------- */

let derniereSeconde = -1;

function mettreAJour() {
  const maintenant = new Date();
  const t = lireHeure(maintenant, reglages.fuseau);

  // --- Aiguilles ---
  // En mode fluide, on ajoute les millisecondes pour un mouvement continu
  const fraction = reglages.fluide ? maintenant.getMilliseconds() / 1000 : 0;

  tourner(aiguilleSecondes, (t.s + fraction) * 6);       // 360° / 60 s = 6° par seconde
  tourner(aiguilleMinutes,  (t.m + t.s / 60) * 6);       // 6° par minute
  tourner(aiguilleHeures,   ((t.h % 12) + t.m / 60) * 30); // 360° / 12 h = 30° par heure

  // Le reste ne change qu'une fois par seconde
  if (t.s === derniereSeconde) return;
  derniereSeconde = t.s;

  // --- Horloge numérique ---
  const format = formaterHeure(t);
  texteHeure.textContent = format.texte;
  texteAmPm.textContent  = format.ampm;

  // --- Textes ---
  texteNomVille.textContent = nomDeLaVille(reglages.fuseau);
  texteDate.textContent     = lireDate(maintenant, reglages.fuseau);
  texteJourNuit.textContent = (t.h >= 6 && t.h < 19) ? "Jour" : "Nuit";
  texteDecalage.textContent = calculerDecalage(maintenant, reglages.fuseau);

  // --- Heures de toutes les villes ---
  document.querySelectorAll(".ville-bouton").forEach((bouton) => {
    const th = lireHeure(maintenant, bouton.dataset.fuseau);
    const f = formaterHeure(th);
    bouton.querySelector(".heure-ville").textContent =
      f.texte.slice(0, 5) + (f.ampm ? " " + f.ampm : "");
  });
}


/* ---------- 6. RÉGLAGES ---------- */

// Sauvegarde dans le navigateur (localStorage)
function sauvegarder() {
  try {
    localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(reglages));
  } catch (erreur) {
    // Pas grave si le stockage est bloqué
  }
}

// Recharge les réglages sauvegardés
function charger() {
  try {
    const texte = localStorage.getItem(CLE_SAUVEGARDE);
    if (texte) reglages = { ...reglages, ...JSON.parse(texte) };
  } catch (erreur) {
    // Si les données sont abîmées, on garde les réglages par défaut
  }
}

// Applique les réglages à la page (couleurs, boutons, menu...)
function appliquerReglages() {
  // Thème
  document.documentElement.dataset.theme = reglages.theme;
  document.querySelectorAll(".bouton-theme").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.theme === reglages.theme);
  });

  // Couleur personnalisée (ou celle du thème)
  if (reglages.accent) {
    document.documentElement.style.setProperty("--accent", reglages.accent);
    choixCouleur.value = reglages.accent;
  } else {
    document.documentElement.style.removeProperty("--accent");
    const couleurTheme = getComputedStyle(document.documentElement)
      .getPropertyValue("--accent").trim();
    choixCouleur.value = couleurTheme;
  }

  // Format 24 h / 12 h
  btn24h.setAttribute("aria-pressed", reglages.format24);
  btn12h.setAttribute("aria-pressed", !reglages.format24);

  // Ville, mode fluide
  choixVille.value = reglages.fuseau;
  modeFluide.checked = reglages.fluide;
  document.querySelectorAll(".ville-bouton").forEach((b) => {
    b.classList.toggle("active", b.dataset.fuseau === reglages.fuseau);
  });

  derniereSeconde = -1;      // force la mise à jour des textes
  mettreAJour();
}

// Écoute les actions de l'utilisateur
function brancherEvenements() {
  choixVille.addEventListener("change", () => {
    reglages.fuseau = choixVille.value;
    sauvegarder();
    appliquerReglages();
  });

  // Clic sur une ville de la liste
  listeVilles.addEventListener("click", (evenement) => {
    const bouton = evenement.target.closest(".ville-bouton");
    if (!bouton) return;
    reglages.fuseau = bouton.dataset.fuseau;
    sauvegarder();
    appliquerReglages();
  });

  btn24h.addEventListener("click", () => {
    reglages.format24 = true;
    sauvegarder();
    appliquerReglages();
  });

  btn12h.addEventListener("click", () => {
    reglages.format24 = false;
    sauvegarder();
    appliquerReglages();
  });

  modeFluide.addEventListener("change", () => {
    reglages.fluide = modeFluide.checked;
    sauvegarder();
  });

  document.querySelectorAll(".bouton-theme").forEach((bouton) => {
    bouton.addEventListener("click", () => {
      reglages.theme = bouton.dataset.theme;
      reglages.accent = null;          // on repart de la couleur du thème
      sauvegarder();
      appliquerReglages();
    });
  });

  choixCouleur.addEventListener("input", () => {
    reglages.accent = choixCouleur.value;
    document.documentElement.style.setProperty("--accent", reglages.accent);
    sauvegarder();
  });

  btnReset.addEventListener("click", () => {
    reglages.accent = null;
    sauvegarder();
    appliquerReglages();
  });
}


/* ---------- 7. DÉMARRAGE ---------- */

construireCadran();
construireListeVilles();
charger();
brancherEvenements();
appliquerReglages();

// Toutes les 50 ms : assez rapide pour un mouvement fluide
setInterval(mettreAJour, 50);
