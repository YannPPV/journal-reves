# CURRENTS.md — État du projet et reprise

Dernière mise à jour : 2026-12-16 (doc IA : liens, CHOIX_TECHNIQUES.md, méthode de travail) · Consignes complètes : `docs/EVALUATION.md` (checklist section 10) · Choix : `docs/CHOIX_TECHNIQUES.md`

**Date limite : dimanche 20 décembre 2026, 23h59.**

## Prochaine séance
- Aucun code le 16/12 au soir. Reprendre par l'écran **Nouveau rêve** → `createDream` (question ouverte : comment l'écran récupère-t-il la base `db` ?).
- Bonus mis de côté pour le moment (3 pts au barème) : à rediscuter après les trois fonctionnalités obligatoires.
- Yann doit récupérer `DreamFilters.tsx` sur la page Notion du sujet.

## Reprendre le projet
1. `npm install` puis `npx expo start`, test avec Expo Go sur appareil réel.
2. Relire `docs/EVALUATION.md` (barème et checklist), puis la section « À faire ».
3. Avant chaque commit : `npx tsc --noEmit` et `npx expo lint`.

## Fait (socle du TD)
- Expo SDK 58 + Expo Router, onglets natifs « Nouveau rêve » / « Journal ».
- Modèle `Dream` (type, tonalité, clarté, personnages, tags), `DreamForm`, `DateField`, `DreamList`, thème clair/sombre.
- Stockage actuel : `expo-sqlite/kv-store` (`src/storage/dream-storage.ts`) — à remplacer.

## Fichiers fournis ajoutés (2026-12-09)
- `src/data/database.ts` : complet. Schéma v1 (`dreams`, `tags`, `dream_tags`), migrations via `PRAGMA user_version`.
- `src/app/_layout.tsx` : version fournie intégrée (`SQLiteProvider` + `migrateDatabase`). Reste à y déclarer l'écran `dream/[id]` quand il existera.
- `src/data/dream-repository.ts` : version partielle ajoutée. Déjà écrits : `searchDreams` (mots-clés seulement), `getDream`, `createDream` (transaction), `findOrCreateTags`, `linkTags`, `rowToDream`, `buildSearchText`. Marqués « À compléter » : filtres type/tonalité/tag dans `DreamFilters` et `searchDreams`, `listTags`, `updateDream`, `deleteDream`, `dreamToInput`.
- Ces ajouts ne cassent pas l'app tant que les écrans ne sont pas branchés. Commités ; `tsc` et `lint` non relancés depuis ces ajouts.

## En cours
- **Étape 1 (stockage SQLite)** : brancher les écrans sur le repository (voir ci-dessous). `DreamFilters.tsx` n'est pas encore ajouté.

## À faire (ordre conseillé, points du barème)
**0. Socle**
- [x] `tsc` et `lint` sans erreur au départ (vérifié par Yann, 2026-12-09).
- [x] `src/data/database.ts`
- [~] `src/data/dream-repository.ts` (ajouté, partiel : reste à compléter)
- [ ] `src/components/DreamFilters.tsx` (à ajouter, partiel, à compléter)
- [x] `src/app/_layout.tsx` (version fournie, SQLiteProvider ; écran `dream/[id]` à déclarer plus tard)

**1. Stockage SQLite (3 pts)** — consignes du sujet :
- [x] Remplacer `_layout.tsx` par la version fournie.
- [ ] Brancher **Nouveau rêve** (`(tabs)/index.tsx`) sur `createDream`, à la place de `addDream`.
- [ ] Brancher **Journal** (`(tabs)/journal.tsx`) sur `searchDreams`, à la place de `listDreams`.
- [ ] Supprimer `src/storage/dream-storage.ts` quand il n'est plus utilisé.
- Critères : un rêve reste après fermeture de l'app ; « Vol » / « VOL » = même tag en base ; aucun SQL dans les écrans.

**2. Modification / suppression (4 pts)** — écrire `updateDream`, `deleteDream`, `dreamToInput` ; créer `src/app/dream/[id].tsx` ; `onPressDream` dans le Journal ; déclarer l'écran dans `_layout.tsx` ; suppression avec confirmation compatible web.

**3. Recherche et filtres (3 pts)** — `DreamFilters` dans le Journal ; filtres type, tonalité, tag (`listTags` + `tagId` en sous-requête), option « Tous ».

**4. Transversal / rendu** — code commenté, clair/sombre, test Expo Go, 2 bonus aboutis (3 pts), README-rapport (lancement, architecture + schéma de la base, choix, difficultés), captures dans `docs/captures/`, envoi e-mail `[B2DEV - DevMobile] NOM Prénom`.

## Points d'attention
- Les rêves du TD (kv-store) ne sont pas migrés : le journal repart vide, c'est normal.
- Le README actuel est celui par défaut d'Expo : à réécrire (c'est le rapport noté, 2 pts).
