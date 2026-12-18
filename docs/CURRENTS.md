# CURRENTS.md — État du projet et reprise

Dernière mise à jour : 2026-12-18 (étapes 1, 2 et 3 terminées et testées ; refonte graphique entièrement écrite, test sur téléphone en cours ; puis bonus, captures, rendu) · Consignes complètes : `docs/EVALUATION.md` (checklist section 10) · Choix : `docs/CHOIX_TECHNIQUES.md`

**Date limite : dimanche 20 décembre 2026, 23h59.**

## Prochaine séance
- **Branche courante : `feat/filters`** (créée après le merge de la PR #2 `feat/edit-delete` dans `master`).
- Étape 1 terminée, testée sur téléphone et mergée. Captures (`docs/captures/`, clair et sombre) : à faire à la fin, en une seule séance.
- **Étape 2, fait (2026-12-17)** dans `dream-repository.ts`, écrit par Yann : `updateDream` (transaction : `UPDATE` + `linkTags`), `deleteDream` (un seul `DELETE`, cascade sur `dream_tags`, sans transaction : choix noté), `dreamToInput` (`tags` : `Tag[]` → `string[]` avec `.map`). `tsc` et lint sans erreur.
- **Étape 2, écran de modification écrit (2026-12-17)** : `src/app/dream/[id].tsx` (`useLocalSearchParams`, `getDream` dans un `useEffect`, états `loading` / introuvable / formulaire, `DreamForm` pré-rempli avec `dreamToInput`, `updateDream` puis `router.back()`), `onPressDream` branché dans le Journal (`router.push` vers `/dream/[id]`), écran déclaré dans `_layout.tsx`. `tsc` et lint sans erreur ; **pas encore testé sur téléphone**.
- **Étape 2, suppression écrite (2026-12-18)** : `src/components/ConfirmModal.tsx` (boîte de confirmation basée sur `Modal`, générique) et bouton « Supprimer ce rêve » dans `dream/[id].tsx` (`deleteDream` puis `router.back()`). `tsc` et lint sans erreur.
- **Étape 2 terminée (2026-12-18)** : modification et suppression testées sur téléphone avec Expo Go, elles fonctionnent. Captures (modification, suppression, clair et sombre) à faire en fin de projet.
- **Étape 3 terminée (2026-12-18)** : `DreamFilters` (type, tonalité, tag) et `listTags` dans `dream-repository.ts` ; `searchDreams` avec une condition par filtre (tag en sous-requête) ; `journal.tsx` garde `filters`, charge les tags dans un `useFocusEffect` séparé et remet le filtre à « Tous » si le tag disparaît ; `DreamFilters.tsx` avec trois `Picker` et la constante `ALL`. `tsc` et lint sans erreur ; testé sur téléphone avec Expo Go. Choix notés dans `CHOIX_TECHNIQUES.md`. Captures (filtres, clair et sombre) à faire en fin de projet.
- **Étape suivante : bonus (2 aboutis, 3 pts), puis README final, captures, test de clone propre, envoi.**
- **Choix notés (2026-12-17)** : état `loading` séparé de `dream`, `router.back()` après enregistrement (« Mes choix ») ; réutilisation de `DreamForm` (imposée par le sujet, tableau des choix imposés). Choix de la suppression notés le 2026-12-18 (`Modal`, `router.back()`).
- **Mes choix à noter** (`CHOIX_TECHNIQUES.md`, « Mes choix ») : seulement les décisions de Yann (réutilisation de `DreamForm`). Ne pas y mettre les éléments fournis par le sujet (repository, `useSQLiteContext()`, `useFocusEffect`).
- **Difficultés du README** : section volontairement vide, à remplir seulement avec ce que Yann a réellement rencontré.
- Bonus mis de côté pour le moment (3 pts au barème) : à rediscuter après les trois fonctionnalités obligatoires.

- **Refonte graphique (2026-12-18, branche `design`, rien de commité depuis le merge de `dev`)** : maquette (5 écrans, clair et sombre ; fichier supprimé du dépôt, brief dans `docs/MAQUETTE_CLAUDE_DESIGN.md`). Police système conservée. **Tout est écrit, `tsc` et lint OK ; testés sur téléphone : écran Modifier et barre du bas seulement.** Fait : palette (`theme.ts`, + `onError`), `ScreenTitle`, **onglet Accueil** (`(tabs)/index.tsx`, `countDreams`, `getLatestDream`), « Nouveau rêve » déplacé dans `(tabs)/new.tsx` (Expo Router ouvre toujours `index`), `DreamCard` extraite de `DreamList`, Journal (recherche en pilule, filtres en trois colonnes égales dans des `Host` séparés, marges par une `View` : le padding d'un `Host` déborde), formulaire (récit de hauteur fixe, prop `footer`), écran Modifier (`BackHeader`, en-tête natif masqué, bouton Supprimer dans le défilement du formulaire), `ConfirmModal` restylée, barre d'onglets aux couleurs du thème, thème de navigation. **Reste : test sur téléphone (clair et sombre, Accueil, Journal, filtres), tri et commits, captures.**
- **Écartés par Yann** : filtres en puces cliquables, état « aucun résultat », mascotte, compteur de rêves, formulaire reconstruit en React Native pur (essayé puis retiré).

## Reprendre le projet
1. `npm install` puis `npx expo start`, test avec Expo Go sur appareil réel.
2. Relire `docs/EVALUATION.md` (barème et checklist), puis la section « À faire ».
3. Avant chaque commit : `npx tsc --noEmit` et `npx expo lint`.

## Fait (socle du TD)
- Expo SDK 58 + Expo Router, onglets natifs « Nouveau rêve » / « Journal ».
- Modèle `Dream` (type, tonalité, clarté, personnages, tags), `DreamForm`, `DateField`, `DreamList`, thème clair/sombre.
- Ancien stockage `expo-sqlite/kv-store` (`src/storage/dream-storage.ts`) : remplacé par SQLite et supprimé (2026-12-17).

## Fichiers fournis ajoutés (2026-12-09)
- `src/data/database.ts` : complet. Schéma v1 (`dreams`, `tags`, `dream_tags`), migrations via `PRAGMA user_version`.
- `src/app/_layout.tsx` : version fournie intégrée (`SQLiteProvider` + `migrateDatabase`). Reste à y déclarer l'écran `dream/[id]` quand il existera.
- `src/data/dream-repository.ts` : version partielle ajoutée. Déjà écrits : `searchDreams` (mots-clés seulement), `getDream`, `createDream` (transaction), `findOrCreateTags`, `linkTags`, `rowToDream`, `buildSearchText`. Marqués « À compléter » : filtres type/tonalité/tag dans `DreamFilters` et `searchDreams`, `listTags`, `updateDream`, `deleteDream`, `dreamToInput`.
- Ces ajouts ne cassent pas l'app tant que les écrans ne sont pas branchés. Commités ; `tsc` et `lint` non relancés depuis ces ajouts.

## En cours
- Rien en cours : les étapes 1 (stockage SQLite), 2 (modification, suppression) et 3 (recherche et filtres) sont terminées et testées. Reste : bonus, transversal et rendu. Commit de l'étape 3 à faire.

## À faire (ordre conseillé, points du barème)
**0. Socle**
- [x] `tsc` et `lint` sans erreur au départ (vérifié par Yann, 2026-12-09).
- [x] `src/data/database.ts`
- [x] `src/data/dream-repository.ts` (complet : filtres, `listTags`, modification, suppression, `dreamToInput`)
- [x] `src/components/DreamFilters.tsx` (recherche + trois `Picker`)
- [x] `src/app/_layout.tsx` (version fournie, SQLiteProvider ; écran `dream/[id]` à déclarer plus tard)

**1. Stockage SQLite (3 pts)** — consignes du sujet :
- [x] Remplacer `_layout.tsx` par la version fournie.
- [x] Brancher **Nouveau rêve** (`(tabs)/new.tsx`) sur `createDream`, à la place de `addDream` (`useSQLiteContext()`).
- [x] Brancher **Journal** (`(tabs)/journal.tsx`) sur `searchDreams`, à la place de `listDreams` (`[db]` dans les dépendances de `load`).
- [x] Supprimer `src/storage/dream-storage.ts` (plus aucune référence dans `src/`).
- [x] Test Expo Go (2026-12-17) : les rêves restent après fermeture de l'app ; « VOL » puis « Vol » = un seul tag (libellé du premier saisi).
- Critère déjà respecté : aucun SQL dans les écrans.

**2. Modification / suppression (4 pts)**
- [x] `updateDream`, `deleteDream`, `dreamToInput` écrites et testées dans l'app (2026-12-18).
- [x] Créer `src/app/dream/[id].tsx` (réutilise `DreamForm`) : écrit et testé sur téléphone.
- [x] `onPressDream` dans le Journal.
- [x] Déclarer l'écran dans `_layout.tsx`.
- [x] Suppression avec confirmation compatible web (`ConfirmModal`) : écrite et testée sur téléphone.
- [x] Test Expo Go : modifier (avec tags) et supprimer (2026-12-18).

**3. Recherche et filtres (3 pts)** — fait (2026-12-18)
- [x] `DreamFilters` dans le Journal ; filtres type, tonalité, tag (`listTags` + `tagId` en sous-requête), option « Tous ».
- [x] Test Expo Go : filtres seuls et combinés avec la recherche.

**4. Transversal / rendu** — code commenté, clair/sombre, test Expo Go, 2 bonus aboutis (3 pts), README-rapport (lancement, architecture + schéma de la base, choix, difficultés), captures dans `docs/captures/`, envoi e-mail `[B2DEV - DevMobile] NOM Prénom`.

## Points d'attention
- Les rêves du TD (kv-store) ne sont pas migrés : le journal repart vide, c'est normal.
- Le README actuel est celui par défaut d'Expo : à réécrire (c'est le rapport noté, 2 pts).
