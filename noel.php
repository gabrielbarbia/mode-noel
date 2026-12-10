<?php
/**
 * noel.php — Mode Noël : faut-il afficher la décoration aujourd'hui ?
 * https://github.com/gabrielbarbia/mode-noel · Licence MIT
 *
 * Exemple :
 *   require_once __DIR__ . '/noel.php';
 *   if (noel_actif()) { ... afficher <script src="noel.js" data-periode="toujours" defer> ... }
 *
 * Le contrôle côté serveur évite de charger le script en dehors de la période :
 * on passe alors data-periode="toujours" au script, puisque PHP a déjà décidé.
 */

if (!function_exists('noel_actif')) {
    /**
     * @param string                 $mode    'auto' (selon la période), 'toujours' ou 'jamais'
     * @param string                 $periode 'MM-JJ:MM-JJ' — par défaut du 1er décembre au 6 janvier
     * @param DateTimeInterface|null $date    date à tester (par défaut : maintenant, heure de Paris)
     */
    function noel_actif(string $mode = 'auto', string $periode = '12-01:01-06', ?DateTimeInterface $date = null): bool
    {
        if ($mode === 'toujours') {
            return true;
        }
        if ($mode === 'jamais') {
            return false;
        }
        if (!preg_match('/^(\d{1,2})-(\d{1,2}):(\d{1,2})-(\d{1,2})$/', trim($periode), $m)) {
            return false;
        }

        $date  = $date ?? new DateTimeImmutable('now', new DateTimeZone('Europe/Paris'));
        $jour  = (int) $date->format('n') * 100 + (int) $date->format('j');
        $debut = (int) $m[1] * 100 + (int) $m[2];
        $fin   = (int) $m[3] * 100 + (int) $m[4];

        // Une période qui passe le Nouvel An (ex. 12-01:01-06) « fait le tour » de l'année.
        return $debut <= $fin
            ? ($jour >= $debut && $jour <= $fin)
            : ($jour >= $debut || $jour <= $fin);
    }
}
