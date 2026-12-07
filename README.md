# Horloge du monde

## Description
Application web qui affiche l'heure en **horloge analogique** et **numérique**, en temps réel, pour plusieurs villes du monde. Projet Front-End (HTML, CSS, JavaScript pur) — AU 2026/2027.

## Fonctionnalités principales
- Horloge analogique avec aiguilles animées (heures, minutes, secondes)
- Horloge numérique synchronisée (format 24 h ou 12 h AM/PM)
- Multi-fuseaux : 8 villes, avec le décalage par rapport à Tunis
- Indicateur Jour / Nuit
- Personnalisation : 3 thèmes + couleur d'accent au choix
- Mouvement fluide ou saccadé de l'aiguille des secondes
- Réglages sauvegardés dans le navigateur
- Responsive (mobile, tablette, ordinateur)

## Lien GitHub Pages
 👉 [Voir le site](https://jemnichaima717-sys.github.io/jemni_chaima_horloge_monde/)

## Nouveautés explorées
- Utilisation de JavaScript pour actualiser l'heure en temps réel.
- Découverte de la gestion des différents fuseaux horaires.
- Utilisation du CSS pour créer une horloge analogique et personnaliser son apparence.
- Découverte de `localStorage` pour sauvegarder les préférences de l'utilisateur.

## Difficultés rencontrées
- Synchroniser l'horloge analogique avec l'horloge numérique.
- Afficher correctement l'heure de plusieurs villes.
- Faire tourner les aiguilles autour de leur centre.
- Adapter l'interface aux différentes tailles d'écran.

## Solutions apportées
- Utilisation de JavaScript pour mettre à jour les heures régulièrement.
- Gestion des fuseaux horaires pour afficher l'heure de chaque ville.
- Utilisation de `transform` et `transform-origin` pour positionner et faire tourner les aiguilles.
- Utilisation des media queries CSS pour rendre l'application responsive.
```
index.html   -> structure de la page
style.css    -> design, thèmes, responsive
script.js    -> logique de l'horloge
README.md    -> documentation
```
