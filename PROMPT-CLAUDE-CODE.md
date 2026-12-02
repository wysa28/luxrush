# Prompt à coller dans Claude Code

Ouvre Claude Code dans ce dossier (`luxrush-site`), puis copie-colle tout ce qui suit la ligne.

---

# Mission
Crée le site web de **LuxRush** dans ce dossier. LuxRush est un jeu de cartes de devinettes en équipes pour découvrir le Luxembourg. Le site est statique : HTML, CSS et JavaScript vanilla, sans framework ni étape de build. Il doit s'ouvrir avec un petit serveur local et se déployer tel quel sur GitHub Pages ou Netlify. Tout le site est en **français**.

# Ce qui est déjà dans le dossier (ne pas modifier, sauf indication)
- `data/cards.json` : les 44 cartes du jeu (40 cartes question + 4 jokers) et le dos de carte. Chaque carte a `id`, `num` (#001…), `key`, `category` (Villages, Monuments, Food & Drinks, History, Jokers), `level` (facile / moyen / difficile / joker), `points` (1 / 2 / 3), `effects` (eau, eclaboussure, feu, eclairs), `name`, `description`, `facts`, `location`, `question`, `answer`, `image` et `html`.
- `cards-html/*.html` : chaque carte en HTML statique (600×960 px), exactement comme dans le canvas de design. Elles utilisent les polices Google Fonts « Lilita One » et « Lora ».
- `assets/img/` : toutes les images utilisées par les cartes, plus `logo-luxrush.png` (le logo du jeu, à utiliser sur le site).
- `scripts/render-cards.mjs` : script Playwright qui transforme chaque `cards-html/*.html` en PNG dans `assets/cards/`.

# Étape 1 : générer les images des cartes
1. Installe Playwright en dépendance de dev (`npm init -y` si besoin, puis `npm i -D playwright` et `npx playwright install chromium`).
2. Lance `node scripts/render-cards.mjs`. Il faut Internet pour charger les polices.
3. Vérifie que `assets/cards/` contient 45 PNG (44 cartes + `Dos-de-carte.png`). Ouvre-en 3 ou 4 pour vérifier que les titres sont bien en police « Lilita One » (titres arrondis et gras), et non dans une police de secours.
4. Génère aussi `data/cards.js` (`window.LUXRUSH = { ...contenu de cards.json }`), pour que le site marche même sans serveur. Le site lit `cards.json` avec fetch et se rabat sur `window.LUXRUSH` si fetch échoue.

# Contraintes importantes
- L'univers est **inspiré** des jeux Pokémon rétro (Game Boy, Pokédex), mais le site doit être **100 % original**. N'utilise AUCUN élément officiel : pas le mot « Pokémon » dans l'interface, pas de logo, pas de personnage, pas de Poké Ball exacte, pas de police ou de sprite officiels. Notre Pokédex s'appelle le **« LuxDex »**.
- Les cartes s'affichent avec les PNG de `assets/cards/`. Ne les redessine pas.
- Le site est responsive (mobile d'abord) et accessible : contrastes suffisants, `alt` sur les images, navigation au clavier, focus visible. Respecte `prefers-reduced-motion` en coupant ou en réduisant les animations.
- Le nom de la carte est écrit sur l'image. Dans le **Défi**, la carte reste donc **face cachée** (dos de carte) tant que la réponse n'est pas révélée.

# Direction artistique
- **Concept** : le site ressemble à une console portable rétro rouge, le « LuxDex ».
  - Écran vert façon Game Boy : #9bbc0f, #8bac0f, #306230, #0f380f.
  - Coque rouge #d32f2f, fond crème #f5f0e1, contours noirs épais.
  - Ombres « pixel » : box-shadow décalées, sans flou.
- Petites touches luxembourgeoises : bandes rouge (#ef3340), blanc et bleu clair (#00a3e0).
- Couleurs de niveau, reprises des cadres des cartes :
  - Facile +1 : bleu #2f7de1.
  - Moyen +2 : violet #8e44ad.
  - Difficile +3 : orange #f39c12.
  - Joker : gris argent #9aa3ad.
- **Logo** : utilise `assets/img/logo-luxrush.png` (le logo officiel du jeu, déjà en arc) dans la barre de navigation et sur l'accueil.
- **Polices** :
  - « Press Start 2P » pour les titres et les boutons.
  - « VT323 » ou « Pixelify Sans » pour le texte.
  - Charge-les depuis Google Fonts, avec une police monospace en secours.
- **Composants** :
  - Boutons façon bouton de console : arrondis, qui s'enfoncent au clic.
  - Boîtes de dialogue façon RPG : cadre double et petit triangle ▼ qui clignote.
  - Curseur ▶ qui clignote devant l'élément de menu actif.

# Structure : une seule page, navigation par hash
Les sections sont `#accueil`, `#luxdex`, `#regles`, `#defi` et `#apropos`.

Barre de navigation fixe : le logo à gauche, les liens vers les 5 sections, un menu burger sur mobile.

## 1. Accueil (#accueil)
- **Écran de démarrage**
  - Il s'affiche une seule fois par session (sessionStorage dans un try/catch) et a un bouton « Passer ».
  - Écran vert : le logo descend du haut et se pose, avec un petit flash, puis « APPUIE SUR START » clignote.
  - Un clic ou la touche Entrée lance le site.
- **Hero** : le logo en grand et le sous-titre « Le jeu de cartes pour découvrir le Luxembourg ».
- **Carte animée** : au centre, une carte se retourne en boucle, du dos vers une face tirée au hasard, avec un reflet holographique.
- **Compteurs animés** (de 0 à la valeur, calculés depuis cards.json) : nombre de cartes, 4 catégories, 3 niveaux, nombre de jokers.
- **Boutons** : « Ouvrir le LuxDex » et « Comment jouer ».
- **Bandeau des 4 catégories** :
  - Une icône pixel par catégorie, que tu dessines toi-même en SVG : maison, château, fourchette, parchemin.
  - Le nombre de cartes de chaque catégorie.
  - Un clic ouvre le LuxDex filtré sur cette catégorie.

## 2. LuxDex (#luxdex)
- **En-tête façon appareil** : coque rouge, grande lentille bleue qui pulse, et 3 petites LED rouge, jaune et verte.
- **Recherche et filtres**
  - Barre de recherche sur le nom.
  - Filtres en puces par catégorie, et par niveau avec les 4 couleurs.
  - Tri par numéro, nom ou points.
  - Les filtres vont dans l'URL, par exemple `#luxdex?cat=Food%20%26%20Drinks&level=moyen`.
- **Compteur « Découvertes : X / N »** avec une barre de progression pixel.
- **Grille de cartes**
  - Chaque miniature affiche le numéro #001, le nom et un badge de niveau.
  - Les cartes apparaissent en cascade (stagger).
  - Au survol, la carte s'incline en 3D en suivant la souris, avec un reflet holographique.
  - Une carte non découverte porte un petit marqueur « ? », une carte découverte un ✓. L'état est gardé dans localStorage (dans un try/catch).
- **Fiche détaillée**
  - C'est une modale en forme d'écran de console, accessible (focus piégé, `aria-modal`).
  - Ouverture au clic ou avec Entrée. Fermeture avec Échap ou un clic à l'extérieur. Les flèches ← → passent à la carte précédente ou suivante.
  - La carte s'affiche en grand et « se pose » avec un petit rebond.
  - Une boîte de stats pixel montre le numéro, le nom, la catégorie, le niveau, les points et le lieu.
  - La description et les anecdotes (`facts`) sont dans une boîte de dialogue.
  - La question s'écrit avec un effet machine à écrire (un clic termine le texte).
  - Bouton « Révéler la réponse » : la réponse apparaît avec un flash blanc court.
  - Bouton « Marquer comme découverte » / « Retirer ».
  - Effet d'ambiance en fond selon `effects` et `level`, en particules légères (canvas ou CSS) :
    - Bulles et vagues pour l'eau.
    - Éclaboussures violettes pour l'éclaboussure.
    - Braises pour le feu.
    - Éclairs pour les éclairs.
  - Pour les jokers, la fiche est simplifiée : la carte et l'effet (`description`), sans question.

## 3. Comment jouer (#regles)
- **5 étapes illustrées** qui apparaissent au scroll (IntersectionObserver) :
  1. Formez les équipes.
  2. Tirez une carte.
  3. Lisez la question à l'autre équipe.
  4. Devinez et marquez les points de la carte.
  5. Utilisez un joker au bon moment.
- **Barème** : cadre bleu = Facile +1, violet = Moyen +2, orange = Difficile +3. Montre une mini-carte réelle de chaque couleur.
- **Section « Les jokers »** : les 4 jokers avec leur effet (champ `description`).
- Le texte des règles va dans des boîtes de dialogue RPG. Mets un commentaire `<!-- À compléter -->` là où les règles exactes manquent : nombre de joueurs, fin de partie.

## 4. Défi rapide (#defi)
- **Déroulement**
  - Mini-jeu de 10 cartes au hasard parmi les cartes question (hors jokers).
  - La carte est présentée **de dos** et la question s'affiche dans une boîte de dialogue.
  - « Révéler » retourne la carte en 3D et montre la réponse.
  - Le joueur clique ensuite « J'avais juste » (il gagne les points de la carte) ou « Raté ».
- **Score** en haut, en barre de PV qui se remplit, avec un compteur de série 🔥.
- **Écran de fin**
  - Score total et rang selon le score : « Touriste », « Explorateur », « Vrai Luxembourgeois », « Légende du Grand-Duché ».
  - Bouton « Rejouer ».
  - Le meilleur score est gardé dans localStorage.

## 5. À propos de nous (#apropos)
- **« Notre histoire »** : 2 paragraphes sur l'idée de créer un jeu pour découvrir le Luxembourg en s'amusant. Écris un texte neutre et marque-le `<!-- À personnaliser -->`.
- **« L'équipe »** : des fiches « dresseur » avec un avatar pixel généré en CSS à partir des initiales, le prénom, le rôle, une phrase et une stat fun. Les données viennent d'un tableau `TEAM` en haut de `js/team.js`, avec 3 entrées placeholder (« Prénom 1 », etc.) faciles à modifier.
- **« Nos valeurs »** : 3 badges pixel (Découverte, Esprit d'équipe, Fierté locale).
- **Contact** : un lien mailto et des liens réseaux sociaux, en placeholders.

## Pied de page
- Le texte « LuxRush © 2026 – Fait avec ❤️ au Luxembourg » et les liens vers les sections.
- La mention : « Projet fan indépendant, non affilié à Nintendo, Game Freak ou The Pokémon Company. »

# Animations
- **Changement de section** : flash blanc rapide, puis l'écran se « referme » en bandes horizontales, comme une transition de combat (400 ms maximum).
- **Fond de l'accueil** : petits nuages ou pixels qui défilent lentement, avec une parallaxe légère.
- **Technique** : uniquement des classes CSS et `requestAnimationFrame`, sans librairie lourde.
- Avec `prefers-reduced-motion` : pas de transition de page, pas d'inclinaison et pas de particules.

# Organisation des fichiers à créer
```
index.html
css/style.css
js/app.js        (navigation, chargement des données, état)
js/luxdex.js
js/defi.js
js/team.js
js/effects.js    (tilt, holo, particules, transitions)
data/cards.js    (généré à l'étape 1)
assets/cards/    (généré à l'étape 1)
assets/icons/    (SVG pixel que tu crées)
README.md        (comment modifier les cartes, l'équipe et les textes, regénérer les PNG, déployer sur GitHub Pages ou Netlify)
```

# Vérifications avant de dire que c'est fini
- Lance un serveur local (`npx serve .` ou `python -m http.server`) et ouvre le site avec Playwright en 390 px et en 1440 px de large.
  - Fais une capture de chaque section, de la fiche d'une carte et du défi.
  - Regarde les captures et corrige tout ce qui déborde ou se lit mal.
- Aucune erreur dans la console, et les 44 images de cartes se chargent.
- Ces fonctions marchent : filtres, recherche, flèches de la modale, défi, localStorage.
- Images en `loading="lazy"`, pas plus d'environ 60 particules à la fois.
- À la fin, donne-moi la liste des éléments placeholder à remplir (équipe, histoire, règles exactes) et la commande pour lancer le site en local.
