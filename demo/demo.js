/* Démonstration : bascule clair / sombre pour montrer l'adaptation automatique des couleurs. */
(function () {
    'use strict';

    // demo/?capture : coupe les fondus (utile pour les captures d'écran automatiques).
    if (/[?&]capture\b/.test(window.location.search)) {
        document.documentElement.classList.add('demo-capture');
    }

    // demo/?sombre : ouvre directement la démonstration en thème sombre.
    if (/[?&]sombre\b/.test(window.location.search)) {
        document.documentElement.classList.add('demo-sombre');
        window.addEventListener('load', function () {
            window.setTimeout(function () {
                if (window.Noel && window.Noel.rafraichirCouleurs) {
                    window.Noel.rafraichirCouleurs();
                }
            }, 450);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        var bouton = document.querySelector('[data-theme-bascule]');
        if (!bouton) {
            return;
        }
        if (document.documentElement.classList.contains('demo-sombre')) {
            bouton.textContent = 'Revenir au thème clair';
        }
        bouton.addEventListener('click', function () {
            var sombre = document.documentElement.classList.toggle('demo-sombre');
            bouton.textContent = sombre ? 'Revenir au thème clair' : 'Essayer le thème sombre';
            // On attend la fin du fondu des couleurs (0,4 s) avant de recalculer la neige.
            window.setTimeout(function () {
                if (window.Noel && window.Noel.rafraichirCouleurs) {
                    window.Noel.rafraichirCouleurs();
                }
            }, 450);
        });
    });
}());
