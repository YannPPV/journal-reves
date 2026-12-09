# CURRENTS.md — État du projet et reprise

Dernière mise à jour : 2026-12-09 · Consignes complètes : `docs/EVALUATION.md` (checklist section 8)

## Reprendre le projet
1. `npm install` puis `npx expo start`, test avec Expo Go sur appareil réel.
2. Relire `docs/EVALUATION.md` (barème et checklist), puis la section « À faire ».
3. Avant chaque commit : `npx tsc --noEmit` et `npx expo lint`.

## Fait (socle du TD)
- Expo SDK 58 + Expo Router, onglets natifs « Nouveau rêve » / « Journal ».
- Modèle `Dream` (type, tonalité, clarté, personnages, tags), `DreamForm`, `DateField`, `DreamList`, thème clair/sombre.
- Stockage actuel : `expo-sqlite/kv-store` (`src/storage/dream-storage.ts`) — à remplacer.

## En cours
- **Ajout du premier fichier fourni : `src/data/database.ts`** (schéma SQLite + migrations, fichier complet). Les 4 fichiers fournis sont ajoutés au fur et à mesure (les ajouts ne cassent pas l'app tant que les écrans ne sont pas branchés).

## À faire (ordre conseillé, points du barème)
**0. Socle**
- [x] `tsc` et `lint` sans erreur au départ (vérifié par Yann, 2026-12-09).
- [ ] `src/data/database.ts` (en cours)
- [ ] `src/data/dream-repository.ts` (partiel, à compléter)
- [ ] `src/components/DreamFilters.tsx` (partiel, à compléter)
- [ ] `src/app/_layout.tsx` (version fournie, SQLiteProvider)

**1. Stockage SQLite (3 pts)** — `_layout.tsx` fourni (SQLiteProvider) ; Nouveau rêve → `createDream` ; Journal → `searchDreams` ; supprimer `dream-storage.ts`.

**2. Modification / suppression (4 pts)** — écrire `updateDream`, `deleteDream`, `dreamToInput` ; créer `src/app/dream/[id].tsx` ; `onPressDream` dans le Journal ; déclarer l'écran dans `_layout.tsx` ; suppression avec confirmation compatible web.

**3. Recherche et filtres (3 pts)** — `DreamFilters` dans le Journal ; filtres type, tonalité, tag (`listTags` + `tagId` en sous-requête), option « Tous ».

**4. Transversal / rendu** — code commenté, clair/sombre, test Expo Go, 2 bonus aboutis (3 pts), README-rapport (lancement, architecture + schéma de la base, choix, difficultés), captures dans `docs/captures/`, confirmer la date limite (non renseignée), envoi e-mail `[B2DEV - DevMobile] NOM Prénom`.

## Points d'attention
- Les rêves du TD (kv-store) ne sont pas migrés : le journal repart vide, c'est normal.
- Le README actuel est celui par défaut d'Expo : à réécrire (c'est le rapport noté, 2 pts).
