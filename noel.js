/*!
 * Mode Noël v1.0.0 — une ambiance de fêtes légère et élégante pour vos sites.
 * Neige animée (canvas), guirlande lumineuse, bonnet, houx et neige posée.
 * https://github.com/gabrielbarbia/mode-noel · Licence MIT · © 2026 Gabriel Barbia
 *
 * Utilisation minimale :
 *   <link rel="stylesheet" href="noel.css">
 *   <script src="noel.js" defer></script>
 *
 * Tous les réglages se font avec des attributs data-* sur la balise <script>
 * (voir README.md) ou avec un objet window.NOEL_OPTIONS défini avant le script.
 */
(function (win, doc) {
    'use strict';

    if (win.Noel) {
        return; // Script déjà chargé : on ne fait pas tomber la neige deux fois.
    }

    /* =================================================================
       1. RÉGLAGES
       ================================================================= */

    var balise = doc.currentScript;
    var donnees = (balise && balise.dataset) || {};
    var optionsJs = win.NOEL_OPTIONS || {};

    // Lit un réglage : window.NOEL_OPTIONS d'abord, puis l'attribut data-*.
    function lire(nom, defaut) {
        if (optionsJs[nom] !== undefined && optionsJs[nom] !== null) {
            return optionsJs[nom];
        }
        if (donnees[nom] !== undefined) {
            return donnees[nom];
        }
        return defaut;
    }

    // « non », « false », « 0 », « off » => faux ; tout le reste => vrai.
    function estOui(valeur) {
        return !(valeur === false || valeur === 0 ||
            /^(non|no|false|0|off)$/i.test(String(valeur).trim()));
    }

    var reglages = {
        periode: String(lire('periode', '12-01:01-06')),          // MM-JJ:MM-JJ | toujours | jamais
        neige: estOui(lire('neige', true)),                        // neige qui tombe
        densite: borner(parseFloat(lire('densite', 1)) || 1, 0.2, 3),
        guirlande: String(lire('guirlande', 'haut')).toLowerCase(), // haut | fixe | non
        bouton: estOui(lire('bouton', true)),                      // bouton ❄ pour couper la neige
        boutonPosition: String(lire('boutonPosition', 'gauche')).toLowerCase(), // gauche | droite
        message: String(lire('message', '')).trim(),               // petit message de fêtes (facultatif)
        bonnet: String(lire('bonnet', '')),                        // sélecteur CSS : bonnet de Noël
        houx: String(lire('houx', '')),                            // sélecteur CSS : brin de houx
        neigePosee: String(lire('neigePosee', '')),                // sélecteur CSS : neige posée dessus
        fond: String(lire('fond', 'auto')).toLowerCase()           // auto | clair | sombre
    };

    function borner(valeur, min, max) {
        return Math.min(max, Math.max(min, valeur));
    }

    /* =================================================================
       2. PÉRIODE D'ACTIVATION (par défaut : du 1er décembre au 6 janvier)
       ================================================================= */

    function dansPeriode(periode, date) {
        var p = String(periode || '').trim().toLowerCase();
        if (p === 'toujours' || p === 'oui') {
            return true;
        }
        if (p === 'jamais' || p === 'non') {
            return false;
        }
        var m = /^(\d{1,2})-(\d{1,2})\s*:\s*(\d{1,2})-(\d{1,2})$/.exec(p);
        if (!m) {
            return false;
        }
        var d = date || new Date();
        var jour = (d.getMonth() + 1) * 100 + d.getDate();
        var debut = Number(m[1]) * 100 + Number(m[2]);
        var fin = Number(m[3]) * 100 + Number(m[4]);
        // Une période qui passe le Nouvel An (ex. 12-01:01-06) « fait le tour ».
        return debut <= fin ? (jour >= debut && jour <= fin) : (jour >= debut || jour <= fin);
    }

    if (!dansPeriode(reglages.periode)) {
        win.Noel = { actif: false, version: '1.0.0', dansPeriode: dansPeriode };
        return;
    }

    /* =================================================================
       3. PETITS OUTILS
       ================================================================= */

    var CLE_PREFERENCE = 'mode-noel:neige';   // « on » / « off », choisi avec le bouton ❄

    function lirePreference() {
        try {
            return win.localStorage.getItem(CLE_PREFERENCE);
        } catch (e) {
            return null; // navigation privée, stockage bloqué…
        }
    }

    function ecrirePreference(valeur) {
        try {
            win.localStorage.setItem(CLE_PREFERENCE, valeur);
        } catch (e) { /* tant pis, le choix ne sera pas mémorisé */ }
    }

    function media(requete) {
        return win.matchMedia ? win.matchMedia(requete) : { matches: false };
    }

    function ecouterMedia(liste, fonction) {
        if (liste.addEventListener) {
            liste.addEventListener('change', fonction);
        } else if (liste.addListener) {
            liste.addListener(fonction); // anciens Safari
        }
    }

    function toutes(selecteur) {
        if (!selecteur) {
            return [];
        }
        try {
            return Array.prototype.slice.call(doc.querySelectorAll(selecteur));
        } catch (e) {
            return []; // sélecteur invalide : on ignore sans casser la page
        }
    }

    function aleatoire(min, max) {
        return min + Math.random() * (max - min);
    }

    function variableCss(nom) {
        var source = doc.body || doc.documentElement;
        return win.getComputedStyle(source).getPropertyValue(nom).trim();
    }

    var reduireAnimations = media('(prefers-reduced-motion: reduce)');
    var modeSombre = media('(prefers-color-scheme: dark)');

    /* =================================================================
       4. FOND CLAIR OU SOMBRE ?
       Sur fond clair, les flocons blancs reçoivent un léger contour
       bleuté pour rester visibles ; sur fond sombre, ils restent purs.
       ================================================================= */

    function couleurDeFond(element) {
        var c = win.getComputedStyle(element).backgroundColor || '';
        var m = c.match(/rgba?\(([^)]+)\)/);
        if (!m) {
            return null;
        }
        var v = m[1].split(/[\s,\/]+/).map(parseFloat);
        if (v.length > 3 && v[3] === 0) {
            return null; // transparent : on regarde l'élément parent
        }
        return v;
    }

    function fondEstSombre() {
        if (reglages.fond === 'sombre') {
            return true;
        }
        if (reglages.fond === 'clair') {
            return false;
        }
        var v = (doc.body && couleurDeFond(doc.body)) || couleurDeFond(doc.documentElement);
        if (!v) {
            return false; // rien de défini : le navigateur affiche du blanc
        }
        var luminance = (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255;
        return luminance < 0.45;
    }

    function appliquerFond() {
        doc.documentElement.classList.toggle('noel-fond-sombre', fondEstSombre());
    }

    /* =================================================================
       5. DESSINS (SVG)
       ================================================================= */

    var FEUILLE_HOUX = 'M0 0Q2-4 5-6Q6.5-3 8.5-3.5Q10-6.5 12-6.5Q13-3.5 15.5-3.5Q17-6 19-5.5' +
        'Q20-2 22 0Q20 2 19 5.5Q17 6 15.5 3.5Q13 3.5 12 6.5Q10 6.5 8.5 3.5Q6.5 3 5 6Q2 4 0 0Z';

    var DESSINS = {
        flocon:
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
            '<path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7' +
            'M9.5 4.5L12 7l2.5-2.5M17.2 6.1l-.9 3.4 3.4.9M19.7 13.6l-3.4.9.9 3.4' +
            'M14.5 19.5L12 17l-2.5 2.5M6.8 17.9l.9-3.4-3.4-.9M4.3 10.4l3.4-.9-.9-3.4"/>' +
            '<path class="noel-bouton__barre" d="M3 3l18 18"/>' +
            '</svg>',

        bonnet:
            '<svg class="noel-bonnet" viewBox="0 0 64 58" aria-hidden="true" focusable="false">' +
            '<path class="noel-bonnet__tissu" d="M9 44C10 25 23 8 40 7c9-.5 15 5 17 14-5-4-10-3-12 1 2 7 6 14 10 21z"/>' +
            '<path class="noel-bonnet__ombre" d="M40 7c9-.5 15 5 17 14-5-4-10-3-12 1-3-6-5-11-5-15z"/>' +
            '<rect class="noel-bonnet__fourrure" x="3" y="40" width="56" height="14" rx="7"/>' +
            '<circle class="noel-bonnet__pompon" cx="57" cy="23" r="6.5"/>' +
            '</svg>',

        houx:
            '<svg class="noel-houx" viewBox="0 0 48 24" aria-hidden="true" focusable="false">' +
            '<g transform="translate(24 15) rotate(-158)">' +
            '<path class="noel-houx__feuille" d="' + FEUILLE_HOUX + '"/>' +
            '<path class="noel-houx__nervure" d="M1 0H19"/></g>' +
            '<g transform="translate(24 15) rotate(-22)">' +
            '<path class="noel-houx__feuille noel-houx__feuille--b" d="' + FEUILLE_HOUX + '"/>' +
            '<path class="noel-houx__nervure" d="M1 0H19"/></g>' +
            '<circle class="noel-houx__baie" cx="21.5" cy="16" r="3.2"/>' +
            '<circle class="noel-houx__baie" cx="27" cy="16.8" r="3.2"/>' +
            '<circle class="noel-houx__baie" cx="24.3" cy="12" r="3.2"/>' +
            '<circle class="noel-houx__reflet" cx="20.5" cy="15" r=".9"/>' +
            '<circle class="noel-houx__reflet" cx="26" cy="15.8" r=".9"/>' +
            '<circle class="noel-houx__reflet" cx="23.3" cy="11" r=".9"/>' +
            '</svg>',

        congere:
            '<span class="noel-congere" aria-hidden="true"><span class="noel-congere__neige"></span></span>'
    };

    /* =================================================================
       6. GUIRLANDE LUMINEUSE
       ================================================================= */

    var guirlande = null;
    var largeurGuirlande = 0;

    function dessinerGuirlande() {
        var largeur = doc.documentElement.clientWidth;
        if (!guirlande || largeur === largeurGuirlande) {
            return;
        }
        largeurGuirlande = largeur;

        var pas = largeur < 640 ? 46 : 58;      // écart entre deux ampoules
        var nombre = Math.ceil(largeur / pas) + 1;
        var creux = 15;                          // profondeur de chaque feston
        var fil = 'M0 3';
        var ampoules = '';
        var degrades = '';

        for (var c = 1; c <= 4; c++) {
            degrades += '<radialGradient id="noel-halo-' + c + '" class="noel-halo noel-halo--' + c + '">' +
                '<stop offset="0"/><stop offset="1"/></radialGradient>';
        }

        for (var i = 0; i < nombre; i++) {
            var x0 = i * pas;
            var x = x0 + pas / 2;
            // Courbe en U : son point le plus bas est à y = 3 + creux.
            fil += 'Q' + x + ' ' + (3 + creux * 2) + ' ' + (x0 + pas) + ' 3';

            var couleur = (i % 4) + 1;
            var rythme = ((i * 7 + 3) % 5) + 1;
            var angle = (i % 2 ? 7 : -7);
            var bas = 3 + creux;

            ampoules +=
                '<g class="noel-ampoule noel-ampoule--c' + couleur + ' noel-ampoule--t' + rythme + '"' +
                ' transform="rotate(' + angle + ' ' + x + ' ' + bas + ')">' +
                '<circle class="noel-ampoule__halo" cx="' + x + '" cy="' + (bas + 8) + '" r="11"' +
                ' fill="url(#noel-halo-' + couleur + ')"/>' +
                '<rect class="noel-ampoule__culot" x="' + (x - 2.6) + '" y="' + (bas - 1) + '" width="5.2" height="4.6" rx="1.2"/>' +
                '<ellipse class="noel-ampoule__verre" cx="' + x + '" cy="' + (bas + 8.6) + '" rx="4.2" ry="6"/>' +
                '<ellipse class="noel-ampoule__reflet" cx="' + (x - 1.4) + '" cy="' + (bas + 6.6) + '" rx="1" ry="2"/>' +
                '</g>';
        }

        guirlande.innerHTML =
            '<svg viewBox="0 0 ' + largeur + ' 36" preserveAspectRatio="xMinYMin slice" focusable="false">' +
            '<defs>' + degrades + '</defs>' +
            '<path class="noel-guirlande__fil" d="' + fil + '"/>' +
            ampoules +
            '</svg>';
    }

    function installerGuirlande() {
        if (reglages.guirlande === 'non') {
            return;
        }
        guirlande = doc.createElement('div');
        guirlande.className = 'noel-guirlande' + (reglages.guirlande === 'fixe' ? ' noel-guirlande--fixe' : '');
        guirlande.setAttribute('aria-hidden', 'true');
        doc.body.insertBefore(guirlande, doc.body.firstChild);
        dessinerGuirlande();
    }

    /* =================================================================
       7. DÉCORS : bonnet, houx, neige posée
       ================================================================= */

    // Le décor est placé en position absolue : son parent doit être positionné.
    function preparerSupport(element) {
        if (win.getComputedStyle(element).position === 'static') {
            element.classList.add('noel-porte-deco');
        }
    }

    function installerDecors() {
        toutes(reglages.bonnet).forEach(function (element) {
            preparerSupport(element);
            element.insertAdjacentHTML('beforeend', DESSINS.bonnet);
        });
        toutes(reglages.houx).forEach(function (element) {
            element.insertAdjacentHTML('beforeend', DESSINS.houx);
        });
        toutes(reglages.neigePosee).forEach(function (element) {
            preparerSupport(element);
            element.insertAdjacentHTML('beforeend', DESSINS.congere);
        });
    }

    /* =================================================================
       8. NEIGE QUI TOMBE (canvas)
       Trois couches de profondeur : au loin de petits points flous,
       au milieu un mélange, devant quelques vrais cristaux qui tournent.
       ================================================================= */

    var COUCHES = [
        { part: 0.5, profondeur: 0.35, point: [1.2, 2.2], cristal: [0, 0], partCristaux: 0,
          vitesse: [16, 28], opacite: [0.55, 0.8] },
        { part: 0.36, profondeur: 0.65, point: [2.2, 3.4], cristal: [4, 6], partCristaux: 0.4,
          vitesse: [28, 46], opacite: [0.7, 0.92] },
        { part: 0.14, profondeur: 1, point: [3, 4], cristal: [7, 11], partCristaux: 1,
          vitesse: [46, 72], opacite: [0.85, 1] }
    ];

    var neige = {
        toile: null,
        ctx: null,
        dpr: 1,
        largeur: 0,
        hauteur: 0,
        flocons: [],
        spritePoint: null,
        spritesCristaux: [],
        enCours: false,
        premiereImage: false,
        suspendue: false,
        idAnimation: 0,
        dernier: 0,
        temps: 0,
        defilement: 0,
        mesure: { duree: 0, images: 0 }
    };

    /* ---------- 8a. Flocons dessinés une fois, réutilisés ensuite ---------- */

    function couleursFlocons() {
        var sombre = doc.documentElement.classList.contains('noel-fond-sombre');
        return {
            flocon: variableCss('--noel-flocon') || '#ffffff',
            contour: variableCss('--noel-flocon-contour') ||
                (sombre ? 'rgba(255, 255, 255, 0.22)' : 'rgba(104, 136, 182, 0.78)')
        };
    }

    function nouvelleToile(cote) {
        var toile = doc.createElement('canvas');
        toile.width = toile.height = Math.ceil(cote);
        return toile;
    }

    function dessinerPoint(couleurs) {
        var R = 16;
        var toile = nouvelleToile(R * 2 + 10);
        var c = toile.getContext('2d');
        var m = toile.width / 2;

        // Liseré doux (donne du relief sur fond clair).
        var halo = c.createRadialGradient(m, m, R * 0.45, m, m, R + 5);
        halo.addColorStop(0, couleurs.contour);
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = halo;
        c.fillRect(0, 0, toile.width, toile.height);

        // Cœur du flocon.
        var coeur = c.createRadialGradient(m, m, 0, m, m, R);
        coeur.addColorStop(0, couleurs.flocon);
        coeur.addColorStop(0.55, couleurs.flocon);
        coeur.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = coeur;
        c.beginPath();
        c.arc(m, m, R, 0, Math.PI * 2);
        c.fill();

        toile.echelle = toile.width / (R * 2);
        return toile;
    }

    function rameaux(c, distance, longueur) {
        c.moveTo(0, -distance);
        c.lineTo(-longueur * 0.8, -distance - longueur);
        c.moveTo(0, -distance);
        c.lineTo(longueur * 0.8, -distance - longueur);
    }

    // Trace la silhouette d'un cristal (6 bras) dans le chemin courant.
    function tracerCristal(c, modele, R) {
        c.beginPath();
        for (var bras = 0; bras < 6; bras++) {
            c.moveTo(0, 0);
            c.lineTo(0, -R);
            if (modele === 0) {
                rameaux(c, R * 0.42, R * 0.26);
                rameaux(c, R * 0.7, R * 0.2);
            } else if (modele === 1) {
                rameaux(c, R * 0.55, R * 0.34);
            } else {
                rameaux(c, R * 0.3, R * 0.17);
                rameaux(c, R * 0.55, R * 0.24);
                rameaux(c, R * 0.78, R * 0.15);
            }
            c.rotate(Math.PI / 3);
        }
        if (modele === 1) {
            // Petite plaque hexagonale au centre.
            for (var k = 0; k <= 6; k++) {
                var a = k * Math.PI / 3;
                c[k ? 'lineTo' : 'moveTo'](Math.sin(a) * R * 0.26, -Math.cos(a) * R * 0.26);
            }
        } else {
            c.moveTo(R * 0.12, 0);
            c.arc(0, 0, R * 0.12, 0, Math.PI * 2);
        }
    }

    function dessinerCristal(couleurs, modele) {
        var R = 30;
        var marge = 10;
        var toile = nouvelleToile((R + marge) * 2);
        var c = toile.getContext('2d');
        var m = toile.width / 2;
        var epaisseur = modele === 2 ? 2.6 : 3.2;

        c.translate(m, m);
        c.lineCap = 'round';
        c.lineJoin = 'round';

        // 1er passage : liseré (bleuté sur fond clair, lueur sur fond sombre).
        c.strokeStyle = couleurs.contour;
        c.lineWidth = epaisseur + 3;
        c.shadowColor = couleurs.contour;
        c.shadowBlur = 4;
        tracerCristal(c, modele, R);
        c.stroke();

        // 2e passage : le cristal lui-même.
        c.shadowBlur = 0;
        c.strokeStyle = couleurs.flocon;
        c.lineWidth = epaisseur;
        tracerCristal(c, modele, R);
        c.stroke();

        toile.echelle = toile.width / (R * 2);
        return toile;
    }

    function preparerSprites() {
        var couleurs = couleursFlocons();
        neige.spritePoint = dessinerPoint(couleurs);
        neige.spritesCristaux = [0, 1, 2].map(function (modele) {
            return dessinerCristal(couleurs, modele);
        });
        // Les flocons déjà en vol prennent les nouvelles couleurs.
        neige.flocons.forEach(function (f) {
            f.sprite = f.cristal ? neige.spritesCristaux[f.modele] : neige.spritePoint;
        });
    }

    /* ---------- 8b. Création et recyclage des flocons ---------- */

    function lancerFlocon(f, couche, nImporteOu) {
        f.couche = couche;
        f.cristal = Math.random() < couche.partCristaux;
        f.modele = (Math.random() * 3) | 0;
        f.r = f.cristal ? aleatoire(couche.cristal[0], couche.cristal[1]) : aleatoire(couche.point[0], couche.point[1]);
        f.vy = aleatoire(couche.vitesse[0], couche.vitesse[1]);
        f.amplitude = aleatoire(8, 22) * couche.profondeur;
        f.frequence = aleatoire(0.4, 1.1);
        f.phase = Math.random() * Math.PI * 2;
        f.rotation = Math.random() * Math.PI * 2;
        f.vitesseRotation = aleatoire(-0.6, 0.6);
        f.opacite = aleatoire(couche.opacite[0], couche.opacite[1]);
        f.sprite = f.cristal ? neige.spritesCristaux[f.modele] : neige.spritePoint;
        f.x = Math.random() * neige.largeur;
        f.y = nImporteOu ? Math.random() * neige.hauteur : -f.r * 3 - Math.random() * 60;
        return f;
    }

    function nombreDeFlocons() {
        var aire = neige.largeur * neige.hauteur;
        var nombre = borner(aire / 8500, 45, 180) * reglages.densite;
        return Math.round(nombre);
    }

    // Remplit le ciel, couche par couche (du fond vers l'avant : l'ordre de dessin compte).
    function peupler() {
        var total = nombreDeFlocons();
        var flocons = [];
        COUCHES.forEach(function (couche) {
            var existants = neige.flocons.filter(function (f) { return f.couche === couche; });
            var voulu = Math.round(total * couche.part);
            for (var i = 0; i < voulu; i++) {
                flocons.push(existants[i] || lancerFlocon({}, couche, true));
            }
        });
        neige.flocons = flocons;
    }

    /* ---------- 8c. Animation ---------- */

    function surveillerFluidite(dt) {
        // Si l'appareil peine (moins de ~30 images/s), on retire 30 % des flocons.
        if (neige.temps < 2) {
            return; // on laisse la page finir de se charger
        }
        neige.mesure.duree += dt;
        neige.mesure.images++;
        if (neige.mesure.duree >= 2) {
            var moyenne = neige.mesure.duree / neige.mesure.images;
            if (moyenne > 0.034 && neige.flocons.length > 25) {
                neige.flocons = neige.flocons.filter(function (f, i) { return i % 10 >= 3; });
            }
            neige.mesure.duree = 0;
            neige.mesure.images = 0;
        }
    }

    function image(maintenant) {
        if (!neige.enCours) {
            return;
        }
        neige.idAnimation = win.requestAnimationFrame(image);

        var dt = neige.dernier ? (maintenant - neige.dernier) / 1000 : 1 / 60;
        neige.dernier = maintenant;
        if (dt > 0.1) {
            dt = 0.1; // retour sur l'onglet : pas de bond
        }
        neige.temps += dt;
        surveillerFluidite(dt);

        // Vent : plusieurs vagues lentes qui se superposent, jamais deux fois pareil.
        var t = neige.temps;
        var vent = Math.sin(t * 0.11) * 12 + Math.sin(t * 0.031 + 2) * 18 + Math.sin(t * 0.5 + 1) * 3;

        // Défilement de la page : les flocons proches bougent plus (effet de profondeur).
        var position = win.pageYOffset || 0;
        var decalage = position - neige.defilement;
        neige.defilement = position;
        if (Math.abs(decalage) > 300) {
            decalage = 0; // saut d'ancre : on ignore
        }

        var c = neige.ctx;
        var dpr = neige.dpr;
        var L = neige.largeur;
        var H = neige.hauteur;

        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, neige.toile.width, neige.toile.height);

        for (var i = 0; i < neige.flocons.length; i++) {
            var f = neige.flocons[i];
            var p = f.couche.profondeur;

            f.y += f.vy * dt - decalage * p * 0.35;
            f.x += (vent * p + Math.sin(t * f.frequence + f.phase) * f.amplitude) * dt;
            f.rotation += f.vitesseRotation * dt;

            if (f.y > H + f.r * 3) {
                lancerFlocon(f, f.couche, false);
            } else if (f.y < -f.r * 3 - 80) {
                f.y = H + f.r * 2; // la page remonte : le flocon réapparaît en bas
            }
            if (f.x > L + 24) {
                f.x -= L + 48;
            } else if (f.x < -24) {
                f.x += L + 48;
            }

            var taille = f.r * 2 * f.sprite.echelle;
            c.globalAlpha = f.opacite;
            if (f.cristal) {
                var cos = Math.cos(f.rotation) * dpr;
                var sin = Math.sin(f.rotation) * dpr;
                c.setTransform(cos, sin, -sin, cos, f.x * dpr, f.y * dpr);
                c.drawImage(f.sprite, -taille / 2, -taille / 2, taille, taille);
            } else {
                c.setTransform(dpr, 0, 0, dpr, 0, 0);
                c.drawImage(f.sprite, f.x - taille / 2, f.y - taille / 2, taille, taille);
            }
        }
        c.globalAlpha = 1;

        if (neige.premiereImage) {
            neige.premiereImage = false;
            neige.toile.classList.add('noel-neige--visible'); // apparition en fondu
        }
    }

    function dimensionner() {
        if (!neige.toile) {
            return;
        }
        var largeur = doc.documentElement.clientWidth;
        var hauteur = win.innerHeight;
        // Sur mobile, la barre d'adresse change la hauteur sans arrêt : on ignore les petits écarts.
        var changement = largeur !== neige.largeur || Math.abs(hauteur - neige.hauteur) > neige.hauteur * 0.2;
        neige.dpr = Math.min(win.devicePixelRatio || 1, 2);
        neige.largeur = largeur;
        neige.hauteur = hauteur;
        neige.toile.width = Math.round(largeur * neige.dpr);
        neige.toile.height = Math.round(hauteur * neige.dpr);
        if (changement) {
            peupler();
        }
    }

    function creerToile() {
        if (neige.toile) {
            return;
        }
        neige.toile = doc.createElement('canvas');
        neige.toile.className = 'noel-neige';
        neige.toile.setAttribute('aria-hidden', 'true');
        doc.body.appendChild(neige.toile);
        neige.ctx = neige.toile.getContext('2d');
        preparerSprites();
        dimensionner();
    }

    function demarrer() {
        if (neige.suspendue || doc.hidden) {
            return;
        }
        creerToile();
        if (neige.enCours) {
            // Rallumée pendant le fondu de sortie : l'animation tourne encore.
            neige.toile.classList.add('noel-neige--visible');
            return;
        }
        neige.enCours = true;
        neige.premiereImage = true;
        neige.dernier = 0;
        neige.mesure.duree = 0;
        neige.mesure.images = 0;
        neige.defilement = win.pageYOffset || 0;
        neige.idAnimation = win.requestAnimationFrame(image);
    }

    function arreter() {
        neige.enCours = false;
        win.cancelAnimationFrame(neige.idAnimation);
    }

    function cacher() {
        if (!neige.toile) {
            return;
        }
        neige.toile.classList.remove('noel-neige--visible');
        // On laisse le fondu se terminer avant d'arrêter l'animation.
        win.setTimeout(function () {
            if (!neigeVoulue()) {
                arreter();
            }
        }, 900);
    }

    /* ---------- 8d. Choix du visiteur ---------- */

    // La neige tombe si le site la prévoit, et si le visiteur ne l'a pas coupée.
    // Avec « réduire les animations » activé dans le système, elle reste coupée
    // tant que le visiteur ne la rallume pas lui-même avec le bouton ❄.
    function neigeVoulue() {
        if (!reglages.neige || neige.suspendue) {
            return false;
        }
        var preference = lirePreference();
        if (preference === 'on') {
            return true;
        }
        if (preference === 'off') {
            return false;
        }
        return !reduireAnimations.matches;
    }

    function mettreAJourBouton() {
        var bouton = doc.querySelector('.noel-bouton');
        if (!bouton) {
            return;
        }
        var active = neigeVoulue();
        bouton.setAttribute('aria-pressed', active ? 'true' : 'false');
        bouton.title = active ? 'Arrêter la neige' : 'Faire tomber la neige';
    }

    function appliquerChoix() {
        if (neigeVoulue()) {
            demarrer();
        } else {
            cacher();
        }
        mettreAJourBouton();
    }

    function basculerNeige(forcer) {
        var activer = typeof forcer === 'boolean' ? forcer : !neigeVoulue();
        ecrirePreference(activer ? 'on' : 'off');
        appliquerChoix();
    }

    /* =================================================================
       9. COIN : bouton ❄ et message de fêtes
       ================================================================= */

    function installerCoin() {
        var avecBouton = reglages.bouton && reglages.neige;
        if (!avecBouton && !reglages.message) {
            return;
        }
        var coin = doc.createElement('div');
        coin.className = 'noel-coin' + (reglages.boutonPosition === 'droite' ? ' noel-coin--droite' : '');

        if (avecBouton) {
            var bouton = doc.createElement('button');
            bouton.type = 'button';
            bouton.className = 'noel-bouton';
            bouton.setAttribute('aria-label', 'Neige qui tombe');
            bouton.innerHTML = DESSINS.flocon;
            bouton.addEventListener('click', function () {
                basculerNeige();
            });
            coin.appendChild(bouton);
        }

        if (reglages.message) {
            var message = doc.createElement('p');
            message.className = 'noel-message noel-message--coin';
            message.textContent = reglages.message; // texte brut : aucun risque d'injection
            coin.appendChild(message);
        }

        doc.body.appendChild(coin);
        mettreAJourBouton();
    }

    /* =================================================================
       10. DÉMARRAGE
       ================================================================= */

    var minuterieRedimension = 0;

    function quandInactif(fonction) {
        if (win.requestIdleCallback) {
            win.requestIdleCallback(fonction, { timeout: 1500 });
        } else {
            win.setTimeout(fonction, 250);
        }
    }

    function initialiser() {
        var racine = doc.documentElement;
        racine.classList.add('noel-actif');
        appliquerFond();

        installerGuirlande();
        installerDecors();
        installerCoin();

        // La neige démarre quand la page a fini son travail : jamais au détriment du site.
        if (reglages.neige) {
            var lancer = function () {
                quandInactif(appliquerChoix);
            };
            if (doc.readyState === 'complete') {
                lancer();
            } else {
                win.addEventListener('load', lancer);
            }
        }

        win.addEventListener('resize', function () {
            win.clearTimeout(minuterieRedimension);
            minuterieRedimension = win.setTimeout(function () {
                dessinerGuirlande();
                dimensionner();
            }, 150);
        });

        // Onglet caché : on met la neige en pause (batterie, processeur).
        doc.addEventListener('visibilitychange', function () {
            if (doc.hidden) {
                arreter();
            } else if (neigeVoulue()) {
                demarrer();
            }
        });

        ecouterMedia(reduireAnimations, appliquerChoix);
        ecouterMedia(modeSombre, function () {
            // Laisse le temps au site d'appliquer ses couleurs sombres/claires.
            win.setTimeout(rafraichirCouleurs, 50);
        });
    }

    function rafraichirCouleurs() {
        appliquerFond();
        if (neige.toile) {
            preparerSprites();
        }
    }

    /* =================================================================
       11. API PUBLIQUE : window.Noel
       ================================================================= */

    win.Noel = {
        actif: true,
        version: '1.0.0',
        dansPeriode: dansPeriode,
        rafraichirCouleurs: rafraichirCouleurs,
        neige: {
            // Choix du visiteur (mémorisé) :
            activer: function () { basculerNeige(true); },
            desactiver: function () { basculerNeige(false); },
            basculer: function () { basculerNeige(); },
            estActive: function () { return neigeVoulue(); },
            // Pause temporaire décidée par le site (ex. visionneuse photo ouverte), non mémorisée :
            suspendre: function () {
                neige.suspendue = true;
                cacher();
                mettreAJourBouton();
            },
            reprendre: function () {
                neige.suspendue = false;
                appliquerChoix();
            }
        }
    };

    if (doc.readyState === 'loading') {
        doc.addEventListener('DOMContentLoaded', initialiser);
    } else {
        initialiser();
    }
}(window, document));
