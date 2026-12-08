
/* =========================================================
   script.js — Horloge du monde
   1. Données
   2. Éléments HTML
   3. Fonctions utilitaires
   4. Construction du cadran
   5. Mise à jour de l'horloge
   6. Réglages et sauvegarde
   7. Démarrage
   ========================================================= */


/* ---------- 1. DONNÉES ---------- */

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

const FUSEAU_REFERENCE = "Africa/Tunis";
const CLE_SAUVEGARDE = "horloge-reglages";

const THEMES_VALIDES = ["mediterranee", "nuit", "corail"];

const reglagesDefaut = {
  fuseau: "Africa/Tunis",
  format24: true,
  fluide: true,
  theme: "mediterranee",
  accent: null
};

let reglages = { ...reglagesDefaut };


/* ---------- 2. ÉLÉMENTS HTML ---------- */

const horloge = document.getElementById("horloge");
const aiguilleHeures = document.getElementById("aiguille-heures");
const aiguilleMinutes = document.getElementById("aiguille-minutes");
const aiguilleSecondes = document.getElementById("aiguille-secondes");

const texteNomVille = document.getElementById("nom-ville");
const texteDate = document.getElementById("date-ville");
const texteHeure = document.getElementById("heure-num");
const texteAmPm = document.getElementById("ampm");
const texteJourNuit = document.getElementById("jour-nuit");
const texteDecalage = document.getElementById("decalage");

const choixVille = document.getElementById("choix-ville");
const btn24h = document.getElementById("btn-24h");
const btn12h = document.getElementById("btn-12h");
const modeFluide = document.getElementById("mode-fluide");
const choixCouleur = document.getElementById("choix-couleur");
const btnReset = document.getElementById("btn-reset");
const listeVilles = document.getElementById("liste-villes");


/* ---------- 3. FONCTIONS UTILITAIRES ---------- */

const formateursHeure = {};
const formateursDate = {};

function lireHeure(date, fuseau) {
  if (!formateursHeure[fuseau]) {
    formateursHeure[fuseau] = new Intl.DateTimeFormat("en-GB", {
      timeZone: fuseau,
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hourCycle: "h23"
    });
  }

  const parties = formateursHeure[fuseau].formatToParts(date);
  const valeur = (type) =>
    Number(parties.find((p) => p.type === type).value);

  return {
    h: valeur("hour"),
    m: valeur("minute"),
    s: valeur("second")
  };
}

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

function deuxChiffres(nombre) {
  return String(nombre).padStart(2, "0");
}

function formaterHeure(t) {
  if (reglages.format24) {
    return {
      texte: `${deuxChiffres(t.h)}:${deuxChiffres(t.m)}:${deuxChiffres(t.s)}`,
      ampm: ""
    };
  }

  const heure12 = t.h % 12 || 12;

  return {
    texte: `${deuxChiffres(heure12)}:${deuxChiffres(t.m)}:${deuxChiffres(t.s)}`,
    ampm: t.h < 12 ? "AM" : "PM"
  };
}

function calculerDecalage(maintenant, fuseau) {
  const a = lireHeure(maintenant, fuseau);
  const b = lireHeure(maintenant, FUSEAU_REFERENCE);

  let minutes = (a.h * 60 + a.m) - (b.h * 60 + b.m);

  if (minutes > 720) minutes -= 1440;
  if (minutes < -720) minutes += 1440;

  if (minutes === 0) return "Même heure que Tunis";

  const heures = minutes / 60;
  const signe = heures > 0 ? "+" : "";

  return `${signe}${heures} h par rapport à Tunis`;
}

function tourner(aiguille, angle) {
  aiguille.style.transform = `rotate(${angle}deg)`;
}

function nomDeLaVille(fuseau) {
  const ville = VILLES.find((v) => v.fuseau === fuseau);
  return ville ? ville.nom : "Tunis";
}


/* ---------- 4. CONSTRUIRE LE CADRAN ---------- */

function construireCadran() {
  for (let i = 0; i < 60; i++) {
    const trait = document.createElement("div");

    trait.className = "graduation" + (i % 5 === 0 ? " heure" : "");
    trait.style.setProperty("--i", i);

    horloge.prepend(trait);
  }

  for (let n = 1; n <= 12; n++) {
    const boite = document.createElement("div");

    boite.className = "chiffre";
    boite.style.setProperty("--n", n);

    const span = document.createElement("span");
    span.textContent = n;

    boite.appendChild(span);
    horloge.prepend(boite);
  }
}

function construireListeVilles() {
  VILLES.forEach((ville) => {
    const option = document.createElement("option");

    option.value = ville.fuseau;
    option.textContent = ville.nom;

    choixVille.appendChild(option);

    const li = document.createElement("li");
    const bouton = document.createElement("button");

    bouton.type = "button";
    bouton.className = "ville-bouton";
    bouton.dataset.fuseau = ville.fuseau;

    const nom = document.createElement("span");
    nom.textContent = ville.nom;

    const heure = document.createElement("span");
    heure.className = "heure-ville";

    bouton.append(nom, heure);
    li.appendChild(bouton);
    listeVilles.appendChild(li);
  });
}


/* ---------- 5. METTRE À JOUR L'HORLOGE ---------- */

let derniereSeconde = -1;

function mettreAJour() {
  const maintenant = new Date();
  const t = lireHeure(maintenant, reglages.fuseau);

  const fraction = reglages.fluide
    ? maintenant.getMilliseconds() / 1000
    : 0;

  tourner(aiguilleSecondes, (t.s + fraction) * 6);
  tourner(aiguilleMinutes, (t.m + t.s / 60) * 6);
  tourner(aiguilleHeures, ((t.h % 12) + t.m / 60) * 30);

  if (t.s === derniereSeconde) return;

  derniereSeconde = t.s;

  const format = formaterHeure(t);

  texteHeure.textContent = format.texte;
  texteAmPm.textContent = format.ampm;

  texteNomVille.textContent = nomDeLaVille(reglages.fuseau);
  texteDate.textContent = lireDate(maintenant, reglages.fuseau);

  texteJourNuit.textContent =
    (t.h >= 6 && t.h < 19) ? "Jour" : "Nuit";

  texteDecalage.textContent =
    calculerDecalage(maintenant, reglages.fuseau);

  document.querySelectorAll(".ville-bouton").forEach((bouton) => {
    const th = lireHeure(maintenant, bouton.dataset.fuseau);
    const f = formaterHeure(th);

    bouton.querySelector(".heure-ville").textContent =
      f.texte.slice(0, 5) + (f.ampm ? " " + f.ampm : "");
  });
}


/* ---------- 6. RÉGLAGES ET SAUVEGARDE ---------- */

// Vérifie les paramètres avant de les utiliser
function validerReglages(donnees) {
  const resultat = { ...reglagesDefaut };

  if (VILLES.some((v) => v.fuseau === donnees.fuseau)) {
    resultat.fuseau = donnees.fuseau;
  }

  if (typeof donnees.format24 === "boolean") {
    resultat.format24 = donnees.format24;
  }

  if (typeof donnees.fluide === "boolean") {
    resultat.fluide = donnees.fluide;
  }

  if (THEMES_VALIDES.includes(donnees.theme)) {
    resultat.theme = donnees.theme;
  }

  if (
    typeof donnees.accent === "string" &&
    /^#[0-9a-fA-F]{6}$/.test(donnees.accent)
  ) {
    resultat.accent = donnees.accent;
  }

  return resultat;
}

// Sauvegarde les paramètres
function sauvegarder() {
  try {
    localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(reglages));
  } catch (erreur) {
    console.warn("Impossible de sauvegarder les paramètres.", erreur);
  }
}

// Charge et vérifie les paramètres enregistrés
function charger() {
  try {
    const texte = localStorage.getItem(CLE_SAUVEGARDE);

    if (!texte) return;

    const donnees = JSON.parse(texte);

    if (
      donnees === null ||
      typeof donnees !== "object" ||
      Array.isArray(donnees)
    ) {
      return;
    }

    reglages = validerReglages(donnees);

  } catch (erreur) {
    console.warn("Les paramètres enregistrés sont invalides.", erreur);
    reglages = { ...reglagesDefaut };
  }
}

// Applique les paramètres
function appliquerReglages() {
  document.documentElement.dataset.theme = reglages.theme;

  document.querySelectorAll(".bouton-theme").forEach((b) => {
    b.setAttribute(
      "aria-pressed",
      b.dataset.theme === reglages.theme
    );
  });

  if (reglages.accent) {
    document.documentElement.style.setProperty(
      "--accent",
      reglages.accent
    );

    choixCouleur.value = reglages.accent;
  } else {
    document.documentElement.style.removeProperty("--accent");

    const couleurTheme = getComputedStyle(document.documentElement)
      .getPropertyValue("--accent")
      .trim();

    choixCouleur.value = couleurTheme;
  }

  btn24h.setAttribute("aria-pressed", reglages.format24);
  btn12h.setAttribute("aria-pressed", !reglages.format24);

  choixVille.value = reglages.fuseau;
  modeFluide.checked = reglages.fluide;

  document.querySelectorAll(".ville-bouton").forEach((b) => {
    b.classList.toggle(
      "active",
      b.dataset.fuseau === reglages.fuseau
    );
  });

  derniereSeconde = -1;
  mettreAJour();
}

// Événements
function brancherEvenements() {
  choixVille.addEventListener("change", () => {
    reglages.fuseau = choixVille.value;
    sauvegarder();
    appliquerReglages();
  });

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
      reglages.accent = null;

      sauvegarder();
      appliquerReglages();
    });
  });

  choixCouleur.addEventListener("input", () => {
    reglages.accent = choixCouleur.value;

    document.documentElement.style.setProperty(
      "--accent",
      reglages.accent
    );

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

setInterval(mettreAJour, 50);
