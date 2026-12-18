# CURRENTS.md — État du projet et reprise

Dernière mise à jour : 2026-12-18 · Consignes : [EVALUATION.md](EVALUATION.md) (checklist section 10) · Choix : [CHOIX_TECHNIQUES.md](CHOIX_TECHNIQUES.md)

**Date limite : dimanche 20 décembre 2026, 23h59.**

## État
- **Fonctionnalités obligatoires terminées et testées sur téléphone (Expo Go)** : stockage SQLite (étape 1), modification et suppression avec confirmation (étape 2), recherche et filtres type / tonalité / tag (étape 3).
- **Refonte graphique terminée** (branche `design`, mergée dans `dev`) : palette clair/sombre, onglet Accueil, Journal en frise, formulaire, écran Modifier, boîte de suppression, barre d'onglets. Les champs texte du formulaire sont des `TextInput` React Native (commit `bb177dd`).
- **Bonus** : un seul réalisé, « Interface et ergonomie ». **Décision de Yann (2026-12-18) : pas de second bonus.** Il en faudrait deux pour la note maximale ; le rendu se fait avec un seul.
- **README** : rédigé en entier (lancement, structure, schéma de la base, choix, difficultés, captures).
- **Captures** : les 12 sont dans `docs/captures/` et intégrées au README (6 écrans, clair et sombre, prises sur téléphone le 2026-12-18).
- `tsc` et lint sans erreur (2026-12-18). Aucun SQL dans les écrans.

## Reste à faire
1. Commiter README, docs et captures sur `dev`.
2. Merger `dev` dans `master` (`master` est en retard de ~20 commits : l'enseignant verrait un dépôt vide de SQLite) et pousser.
3. Test de clone propre : `git clone` dans un dossier neuf, `npm install`, `npx expo start`.
4. Mail à julien.couraud@reseau-cd.net, objet `[B2DEV - DevMobile] NOM Prénom`, avec le lien du dépôt, avant dimanche 23h59.

## Reprendre le projet
1. `npm install` puis `npx expo start`, test avec Expo Go sur appareil réel.
2. Relire [EVALUATION.md](EVALUATION.md) (barème et checklist).
3. Avant chaque commit : `npx tsc --noEmit` et `npx expo lint`.

## Points d'attention
- Les rêves du TD (kv-store) ne sont pas migrés : le journal repart vide, c'est normal.
- Section « Mes choix » de `CHOIX_TECHNIQUES.md` : seulement les décisions de Yann, pas les éléments fournis par le sujet.

