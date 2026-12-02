# LuxRush – le site

Site statique (HTML, CSS, JavaScript vanilla, sans build) du jeu de cartes **LuxRush**.

## Lancer le site en local

```bash
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000. Le site marche aussi en double-cliquant sur `index.html` : il lit alors `data/cards.js` au lieu de `data/cards.json`.

## Organisation

```
index.html            la page unique (#accueil, #luxdex, #regles, #defi, #apropos)
css/style.css         tout le style
js/app.js             chargement des données, navigation, accueil, règles
js/luxdex.js          LuxDex : filtres, grille, fiche détaillée
js/defi.js            Défi rapide
js/team.js            l'équipe (tableau TEAM en haut du fichier)
js/effects.js         transitions, inclinaison, machine à écrire, particules
data/cards.json       les cartes (source de vérité)
data/cards.js         copie de cards.json pour l'ouverture sans serveur (générée)
cards-html/           chaque carte en HTML 600×960
assets/cards/         PNG 2× des cartes (impression), générés
assets/cards/web/     WebP 600×960 affichés par le site, générés
assets/icons/         icônes pixel (SVG)
scripts/render-cards.mjs  génère PNG + WebP + data/cards.js
```

## Modifier une carte, une question ou une réponse

1. Modifier la carte dans `data/cards.json` (`name`, `question`, `answer`, `description`, `facts`, `level`, `points`…).
   Une carte sans `question` n'apparaît pas dans le Défi ; sans `answer`, le bouton « Révéler » est masqué.
2. Si le texte est aussi imprimé sur la carte, modifier le fichier correspondant dans `cards-html/`.
3. Regénérer les images et `data/cards.js` (Internet nécessaire pour les polices) :

```bash
npm install && npx playwright install chromium && node scripts/render-cards.mjs
```

## Mot de passe et avis

- Le site demande un mot de passe à chaque chargement (`luxrush`, majuscules ou minuscules). Pour le changer : constante `PASSWORD` dans `js/app.js`, en minuscules.
  C'est une protection simple pour une présentation : le mot de passe reste lisible dans le code du site.
- Après le mot de passe, une boîte demande l'avis (cœur ou dislike). Chaque vote est envoyé au formulaire Google « Avis » :
  les résultats de tous les appareils sont dans Google Forms, onglet **Réponses**. Lien et identifiant de la question : `FORM_URL` et `entry.…` dans `js/app.js`.
  Résultats en direct, style combat : page cachée `#resultats` (ex. https://wysa28.github.io/luxrush/#resultats). Elle lit la feuille Google publiée en CSV (`CSV_URL` dans `js/resultats.js`), avec environ 5 min de retard côté Google.
  Un compteur de secours reste aussi sur chaque appareil : `localStorage.getItem('luxrush.avis')` dans la console.

## Modifier l'équipe et les textes

- **Équipe** : tableau `TEAM` en haut de `js/team.js` (prénom, rôle, phrase, stat, couleur).
- **Histoire, contact, règles exactes** : dans `index.html`, chercher les commentaires `À compléter` et `À personnaliser`.

## Déployer

Pas d'étape de build : on publie le dossier tel quel (le dossier `node_modules/` est inutile en ligne).

- **GitHub Pages** : pousser le dossier sur un dépôt, puis *Settings → Pages → Deploy from a branch*, branche `main`, dossier `/ (root)`.
- **Netlify** : glisser-déposer le dossier sur https://app.netlify.com/drop, ou connecter le dépôt avec une commande de build vide et `.` comme dossier de publication.
