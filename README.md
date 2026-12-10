# ❄️ Mode Noël

**Une ambiance de fêtes légère et élégante pour n'importe quel site web.**
Neige en vrais cristaux, guirlande lumineuse qui scintille, bonnet sur le logo, houx, neige posée… le tout en un seul script, sans aucune dépendance, et qui **s'allume et s'éteint tout seul** chaque année.

👉 **[Voir la démonstration en direct](https://gabrielbarbia.github.io/mode-noel/demo/)**

| Fond clair | Fond sombre |
|---|---|
| ![Mode Noël sur fond clair](docs/apercu-clair.png) | ![Mode Noël sur fond sombre](docs/apercu-sombre.png) |

---

## ✨ Ce que ça fait

- **Neige réaliste** dessinée dans un `<canvas>` : trois couches de profondeur (petits points au loin, cristaux à six branches qui tournent au premier plan), vent qui change doucement et léger effet de profondeur quand on fait défiler la page.
- **Guirlande lumineuse** fine en haut de page, chaque ampoule avec son propre rythme de scintillement.
- **Petites décorations** à poser où vous voulez : bonnet de Noël, brin de houx, neige posée sur un bloc.
- **Bouton ❄** discret pour couper ou rallumer la neige (choix mémorisé), et **message de fêtes** facultatif.
- **Automatique** : actif par défaut **du 1er décembre au 6 janvier**, puis plus rien n'est affiché.
- **S'adapte au site** : flocons avec un liseré bleuté sur fond clair, purs sur fond sombre (détection automatique), et toutes les couleurs sont des variables CSS.

### Et surtout, ça ne gêne pas

| | |
|---|---|
| 🖱️ Clics | La neige et la guirlande laissent passer les clics (`pointer-events: none`). |
| 📐 Mise en page | Rien ne bouge : tout est en position absolue ou fixe. |
| ⚡ Performances | Flocons pré-dessinés une fois, nombre adapté à la taille de l'écran, démarrage quand la page a fini de charger, pause quand l'onglet est caché, allègement automatique si l'appareil rame. |
| ♿ Accessibilité | Option système « réduire les animations » respectée (neige coupée, guirlande immobile), bouton clavier avec `aria-pressed`, décorations masquées aux lecteurs d'écran. |
| 🖨️ Impression | Toute la décoration disparaît à l'impression. |
| 🔒 Vie privée | Aucun cookie, aucun appel externe. Seul le choix « neige oui/non » est gardé dans le navigateur (`localStorage`). |

**Poids** : `noel.js` ≈ 9 Ko et `noel.css` ≈ 3 Ko une fois compressés (gzip).

---

## 🚀 Installation en 2 lignes

Copiez `noel.js` et `noel.css` sur votre site, puis :

```html
<link rel="stylesheet" href="noel.css">
<script src="noel.js" defer></script>
```

C'est tout : du 1er décembre au 6 janvier, la neige tombe et la guirlande s'allume.

### Avec des décorations

```html
<script src="noel.js"
        data-bonnet=".logo"
        data-houx="footer .signature"
        data-neige-posee=".carte"
        data-message="Joyeuses fêtes ✨"
        defer></script>
```

---

## ⚙️ Options

À mettre en attributs `data-*` sur la balise `<script>`, ou dans un objet `window.NOEL_OPTIONS` déclaré **avant** le script (mêmes noms, en camelCase : `neigePosee`, `boutonPosition`).

| Attribut | Valeurs | Par défaut | Rôle |
|---|---|---|---|
| `data-periode` | `MM-JJ:MM-JJ`, `toujours`, `jamais` | `12-01:01-06` | Période d'activation (peut passer le Nouvel An). |
| `data-neige` | `oui` / `non` | `oui` | Neige qui tombe. |
| `data-densite` | `0.2` à `3` | `1` | Quantité de flocons. |
| `data-guirlande` | `haut`, `fixe`, `non` | `haut` | `haut` : en haut de page (défile avec elle). `fixe` : toujours visible en haut de l'écran. |
| `data-bouton` | `oui` / `non` | `oui` | Bouton ❄ pour couper/rallumer la neige. |
| `data-bouton-position` | `gauche` / `droite` | `gauche` | Coin du bouton (en bas). |
| `data-message` | texte | *(aucun)* | Petit message à côté du bouton (masqué sous 480 px de large). |
| `data-bonnet` | sélecteur CSS | *(aucun)* | Pose un bonnet de Noël en haut à droite de chaque élément trouvé. |
| `data-houx` | sélecteur CSS | *(aucun)* | Ajoute un brin de houx à la fin de chaque élément trouvé. |
| `data-neige-posee` | sélecteur CSS | *(aucun)* | Pose une couche de neige sur le haut de chaque élément trouvé. |
| `data-fond` | `auto`, `clair`, `sombre` | `auto` | Force la détection du fond (utile si le fond est une image). |

> 💡 Pour tester en dehors des fêtes : `data-periode="toujours"`.

> 💡 Le message du coin est fixe : sur un site dont le contenu occupe toute la largeur, il peut passer devant un texte quand on fait défiler. Dans ce cas, masquez-le jusqu'à une largeur plus grande (`@media (max-width: 920px) { .noel-message--coin { display: none; } }`) ou écrivez plutôt votre message dans le pied de page (avec la classe `noel-message` pour reprendre le style de la pastille, ou votre propre style).

---

## 🎨 Personnaliser les couleurs

Redéfinissez les variables **après** `noel.css` :

```css
:root {
    --noel-ampoule-1: #ff6b4a;   /* couleurs des ampoules */
    --noel-ampoule-2: #ffc93c;
    --noel-ampoule-3: #2ec4a6;
    --noel-ampoule-4: #8c7cf0;
    --noel-fil: #1e1b3a;         /* fil de la guirlande */
    --noel-bonnet-taille: 1.2em;
    --noel-coin-bas: 90px;       /* remonte le bouton ❄ (ex. au-dessus d'un bandeau cookies) */
}

/* Réglages pour les fonds sombres (classe ajoutée automatiquement sur <html>) */
.noel-fond-sombre {
    --noel-fil: #8fa79a;
}
```

<details>
<summary><strong>Toutes les variables</strong></summary>

| Variable | Rôle |
|---|---|
| `--noel-flocon` | Couleur des flocons (blanc). |
| `--noel-flocon-contour` | Liseré des flocons (automatique si non défini). |
| `--noel-fil`, `--noel-culot` | Fil et culots de la guirlande. |
| `--noel-ampoule-1` à `--noel-ampoule-4` | Couleurs des ampoules. |
| `--noel-guirlande-haut` | Décalage de la guirlande depuis le haut. |
| `--noel-rouge`, `--noel-rouge-ombre`, `--noel-blanc`, `--noel-fourrure-trait` | Bonnet. |
| `--noel-bonnet-taille`, `--noel-bonnet-haut`, `--noel-bonnet-droite`, `--noel-bonnet-rotation` | Taille et position du bonnet. |
| `--noel-vert`, `--noel-vert-clair`, `--noel-baie`, `--noel-houx-taille` | Houx. |
| `--noel-neige-posee`, `--noel-neige-posee-ombre`, `--noel-congere-haut` | Neige posée. |
| `--noel-bouton-fond`, `--noel-bouton-texte`, `--noel-bouton-bord` | Bouton ❄ et message. |
| `--noel-coin-bas`, `--noel-coin-cote` | Position du coin (bouton + message). |
| `--noel-z-neige`, `--noel-z-guirlande`, `--noel-z-coin` | Superpositions (`z-index`). |

</details>

---

## 🐘 Avec PHP : activation côté serveur

Pour ne **rien charger du tout** en dehors des fêtes, laissez PHP décider avec `noel.php` :

```php
<?php require_once __DIR__ . '/noel.php'; ?>
...
<?php if (noel_actif()): ?>
    <script src="noel.js" data-periode="toujours" data-bonnet=".logo" defer></script>
<?php endif; ?>
```

`noel_actif($mode = 'auto', $periode = '12-01:01-06')` accepte aussi `'toujours'` et `'jamais'` : pratique pour un réglage dans l'espace d'administration (Auto / Toujours / Jamais). L'heure utilisée est celle de Paris.

---

## 🧩 API JavaScript

```js
Noel.actif;                 // true si le mode Noël est affiché
Noel.neige.basculer();      // coupe ou rallume la neige (choix mémorisé)
Noel.neige.activer();
Noel.neige.desactiver();
Noel.neige.estActive();
Noel.neige.suspendre();     // pause temporaire, non mémorisée (ex. visionneuse photo ouverte)
Noel.neige.reprendre();
Noel.rafraichirCouleurs();  // après un changement de thème clair/sombre fait par le site
Noel.dansPeriode('12-01:01-06', new Date());
```

La classe `noel-sans-neige` posée sur `<html>` masque aussi la neige.

---

## 🌐 Compatibilité

Navigateurs récents (Chrome, Edge, Firefox, Safari, sur ordinateur et mobile). Aucune dépendance, aucun framework, fonctionne sur n'importe quel site (HTML, PHP, WordPress, etc.).

## 📁 Contenu du dépôt

```
noel.js          le script
noel.css         les styles (variables personnalisables)
noel.php         activation côté serveur (facultatif)
demo/            page de démonstration
docs/            captures d'écran
```

## 📄 Licence

[MIT](LICENSE) — libre d'utilisation, y compris sur des sites commerciaux. Joyeuses fêtes ! 🎄
