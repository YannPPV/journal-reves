# EVALUATION.md — Développement Environnement Mobile (Projet évalué)

Ce fichier reprend toutes les consignes du projet évalué, pour que Claude Code les connaisse et les rappelle au besoin. En cas de doute, la source de vérité reste la page Notion du sujet.

## 1. Informations générales

- **Module** : Développement Environnement Mobile, projet évalué (EPSI Bordeaux, B2, 2026/2027)
- **Enseignant** : Julien Couraud, julien.couraud@reseau-cd.net
- **Durée du module** : 18 h
- **Travail** : **individuel**
- **Sujet** : un « Journal de rêves » mobile. Le projet prolonge le TD : il transforme le socle obtenu en un vrai journal. Les données sont stockées dans une base relationnelle SQLite, et chaque rêve peut être modifié, supprimé et retrouvé grâce à une recherche et à des filtres.

## 2. Rendu

- **Date limite : dimanche 20 décembre, 23h59** (corrections le lundi matin)
- **Envoi** : par e-mail à julien.couraud@reseau-cd.net
- **Objet** : `[B2DEV - DevMobile] NOM Prénom`
- **Contenu du mail** : le lien du dépôt Git

### Code source

- Un dépôt Git (GitHub ou GitLab), public ou partagé avec l'enseignant.
- Un historique de commits régulier et explicite.
- Le dossier `node_modules` est exclu du dépôt (le `.gitignore` du projet le prévoit déjà).
- Après un clonage, `npm install` puis `npx expo start` doivent suffire à lancer l'application.

### Rapport : `README.md` à la racine du dépôt

Il prend la forme d'une documentation technique et contient :

1. **Lancement** : prérequis et commandes pour installer et lancer l'application.
2. **Structure et architecture** : l'organisation des dossiers, le rôle de chaque partie (écrans, composants, repository, base) et le schéma de la base.
3. **Choix de conception et fonctionnalités** : les fonctionnalités obligatoires et les bonus réalisés, les choix techniques et leurs justifications, les difficultés rencontrées.
4. **Captures d'écran** : enregistrées dans `docs/captures/` et intégrées au README. Elles montrent le formulaire, le Journal, les filtres, la modification, la suppression, chaque bonus, ainsi que le mode clair et le mode sombre.

## 3. Barème (sur 20)

| Critère | Points |
|---|---|
| Stockage SQLite | 3 |
| Modification et suppression | 4 |
| Recherche et filtres | 3 |
| Qualité du code | 3 |
| Interface et expérience utilisateur | 2 |
| Rapport | 2 |
| Bonus | 3 |
| **Total** | **20** |

**Règle éliminatoire** : une fonctionnalité qui ne peut pas être testée, parce que l'application ne démarre pas après `npm install` et `npx expo start`, ne rapporte aucun point.

## 4. Compétences évaluées

- Structurer des données dans une base SQLite locale et les manipuler en SQL.
- Isoler l'accès aux données dans une couche dédiée (repository).
- Mettre en œuvre un parcours complet de création, lecture, modification et suppression (CRUD).
- Concevoir une navigation avec paramètres (écran de détail d'un élément).
- Réutiliser et adapter des composants et des exemples existants à un nouveau contexte.
- Produire un code typé, lisible et commenté, et le documenter.

## 5. Point de départ : le socle du TD

Stack du TD : Expo SDK 58 (React Native), TypeScript, Expo Router (routage par fichiers), onglets natifs (`NativeTabs`), Expo UI (`@expo/ui`), thème clair et sombre, `expo-sqlite` (`kv-store` dans le TD), `expo-crypto`. Prérequis côté machine : Node.js LTS (22.13 ou plus, 24.3 ou plus, ou 26 et plus), Expo Go sur le téléphone, un compte Expo (`npx expo login`, indispensable sur iPhone physique). Ne jamais lancer `npx` ni `npm` avec `sudo`.

Structure du socle :

```
src/
├── app/
│   ├── _layout.tsx            pile de navigation racine
│   └── (tabs)/
│       ├── _layout.tsx        onglets natifs
│       ├── index.tsx          écran « Nouveau rêve »
│       └── journal.tsx        écran « Journal »
├── components/
│   ├── DateField.tsx          sélecteur de date (Android, iOS)
│   ├── DateField.web.tsx      sélecteur de date (web)
│   ├── DreamForm.tsx          formulaire réutilisable
│   ├── DreamList.tsx          liste des rêves
│   └── Screen.tsx             conteneur commun des écrans
├── constants/theme.ts         palette clair / sombre
├── hooks/                     use-color-scheme.ts, use-theme.ts
├── lib/text.ts                normalisation et mise en forme des textes
├── storage/dream-storage.ts   persistance locale (supprimé le 2026-12-17)
└── types/dream.ts             modèle de données
```

Avant de commencer, le socle doit fonctionner, et `npx tsc --noEmit` comme `npx expo lint` ne doivent signaler **aucune erreur**.

**Point d'attention** : les rêves enregistrés pendant le TD (dans `kv-store`) ne sont pas transférés dans la base SQLite. Le journal repart vide.

## 6. Fichiers fournis (à ajouter au projet)

Quatre fichiers sont fournis comme exemples de référence. Les parties marquées « À compléter » dans le sujet étaient à écrire en s'inspirant du code qui les entoure. **Toutes sont écrites et intégrées au projet (2026-12-18).**

| Fichier | Statut | Rôle |
|---|---|---|
| `src/data/database.ts` | Complet | Schéma de la base et migrations |
| `src/app/_layout.tsx` | Partiel → complété | Ouverture de la base au démarrage de l'application |
| `src/data/dream-repository.ts` | Partiel → complété | Opérations sur les rêves : création, lecture, recherche… |
| `src/components/DreamFilters.tsx` | Partiel → complété | Barre de recherche et filtres du Journal |

### Schéma de la base (version 1, `database.ts`)

- `dreams` : `id` (TEXT, clé primaire), `text`, `dream_date`, `type`, `tone`, `clarity` (INTEGER), `characters` (tableau JSON), `search_text` (texte normalisé pour la recherche), `created_at`, `updated_at`. Index `idx_dreams_date` sur `dream_date`.
- `tags` : `id`, `label`, `normalized` (**UNIQUE** : « Rêve » et « #reve » donnent « reve », donc un seul tag).
- `dream_tags` : table de liaison (relation plusieurs à plusieurs). `dream_id` référence `dreams(id)` avec **ON DELETE CASCADE**, `tag_id` référence `tags(id)`, clé primaire `(dream_id, tag_id)`.
- Migrations : `PRAGMA user_version` mémorise la version du schéma installée. Seules les étapes manquantes sont exécutées (`if (version < 2) { ... version = 2; }`).
- `PRAGMA foreign_keys = ON` est activé au démarrage.

### Ce qui est déjà fourni dans `dream-repository.ts`

`DreamFilters` (avec seulement `query`), `rowToDream`, `buildSearchText`, `findOrCreateTags`, `linkTags`, `SELECT_DREAMS`, `searchDreams` (critère `query` seulement), `getDream`, `createDream` (dans une transaction).

### Ce qui était à compléter (fait)

- `_layout.tsx` : déclarer l'écran de modification d'un rêve dans la pile.
- `dream-repository.ts` :
  - ajouter les filtres type, tonalité et tag dans le type `DreamFilters` ;
  - ajouter une condition par filtre dans `searchDreams` ;
  - écrire `listTags(db)` : les tags utilisés par au moins un rêve, triés par libellé ;
  - écrire `updateDream(db, id, input)` : modifie un rêve et ses tags, dans une transaction ;
  - écrire `deleteDream(db, id)` : supprime un rêve ;
  - écrire `dreamToInput(dream)` : convertit un `Dream` en `DreamInput` pour pré-remplir le formulaire.
- `DreamFilters.tsx` : un `Picker` par filtre (type, tonalité, tag) avec une option « Tous ».

## 7. Cahier des charges : trois fonctionnalités obligatoires

### 7.1 Stockage dans une base SQLite

Notions : base relationnelle, contraintes garanties par la base (`UNIQUE`, `REFERENCES … ON DELETE CASCADE`), migrations avec `PRAGMA user_version`, `SQLiteProvider` et `useSQLiteContext()`, repository (toutes les requêtes SQL regroupées dans `dream-repository.ts`, les écrans n'écrivent jamais de SQL), requêtes paramétrées (valeurs passées via `?`, **jamais concaténées** dans le SQL, protection contre les injections SQL), transactions avec `withTransactionAsync` (un rêve n'est jamais enregistré sans ses tags).

Travail demandé :
1. Remplacer `src/app/_layout.tsx` par la version fournie.
2. Brancher l'écran **Nouveau rêve** sur `createDream`, à la place de `addDream`.
3. Brancher l'écran **Journal** sur `searchDreams`, à la place de `listDreams`.
4. Supprimer `src/storage/dream-storage.ts` lorsqu'il n'est plus utilisé.

Critères d'acceptation :
- Un rêve saisi apparaît dans le Journal et y reste après la fermeture de l'application.
- Deux rêves qui partagent un tag écrit différemment (« Vol », « VOL ») partagent le même tag en base.
- Aucun écran ne contient de requête SQL.

### 7.2 Modification et suppression d'un rêve

Notions :
- Route dynamique : `src/app/dream/[id].tsx` correspond à `/dream/<identifiant>`. L'écran lit la partie variable avec `useLocalSearchParams()`.
- Navigation avec paramètres : `router.push` ouvre un écran par-dessus le précédent, `router.back()` revient à l'écran précédent.
- Réutilisation de composants : `DreamForm` accepte des valeurs initiales (`initialValue`) et un libellé de bouton (`submitLabel`), donc le même formulaire sert à la création et à la modification. `DreamList` accepte une fonction `onPressDream`, appelée au toucher d'un rêve.

Éléments de syntaxe :

```tsx
// Lire le paramètre d'une route dynamique (src/app/dream/[id].tsx)
const { id } = useLocalSearchParams<{ id: string }>();

// Ouvrir l'écran d'un rêve depuis une liste
router.push({ pathname: '/dream/[id]', params: { id: dream.id } });

// Déclarer un écran dans la pile, avec le titre de son en-tête (_layout.tsx)
<Stack.Screen name="dream/[id]" options={{ title: 'Modifier le rêve' }} />
```

Travail demandé :
1. Dans `dream-repository.ts`, écrire `updateDream`, `deleteDream` et `dreamToInput`, en s'inspirant de `createDream` et de `getDream`. La modification doit mettre à jour le rêve **et** ses tags, dans une transaction.
2. Créer l'écran `src/app/dream/[id].tsx`. Il charge le rêve, affiche `DreamForm` pré-rempli, enregistre les modifications puis revient au Journal.
3. Ouvrir cet écran au toucher d'un rêve dans le Journal.
4. Déclarer l'écran dans `src/app/_layout.tsx`, avec un titre.
5. Proposer la suppression du rêve depuis cet écran, avec une **confirmation** avant la suppression définitive.

Critères d'acceptation :
- Le formulaire de modification affiche toutes les valeurs du rêve, y compris la date, les personnages et les tags.
- Les modifications, notamment l'ajout ou le retrait de tags, sont visibles dans le Journal dès le retour sur cet écran.
- Une suppression demande une confirmation, puis le rêve disparaît du Journal.

**Point d'attention** : `Alert.alert` n'a pas d'effet sur la version web. Une confirmation affichée dans l'écran lui-même (par exemple un bouton qui demande un second appui) fonctionne sur toutes les plateformes.

### 7.3 Recherche et filtres

Notions :
- Recherche par mots-clés : `searchDreams` gère déjà le critère `query`. La colonne `search_text` réunit récit, personnages et tags sous forme normalisée (minuscules, sans accents). Chaque mot saisi doit y apparaître (`LIKE '%mot%'`), donc « lycee » trouve « lycée ».
- Construction dynamique d'une requête : chaque filtre actif ajoute une condition à la liste `where` et sa valeur à la liste `params`. Les conditions sont reliées par `AND`. Un filtre absent n'ajoute rien.
- Sous-requête pour filtrer par tag : `SELECT * FROM table_a WHERE id IN (SELECT a_id FROM table_liaison WHERE b_id = ?)`.
- Rechargement : le Journal relance la recherche quand un filtre change. Les filtres font donc partie des dépendances du `useCallback` passé à `useFocusEffect`.

Travail demandé :
1. Afficher `DreamFilters` au-dessus de la liste du Journal, et relancer la recherche à chaque changement de filtre.
2. Ajouter les filtres **par type de rêve** et **par tonalité**, en reprenant les `Picker` du formulaire (`DreamForm`).
3. Ajouter le filtre **par tag** :
   - écrire `listTags` dans le repository ;
   - ajouter le critère `tagId` à `searchDreams` (sous-requête sur `dream_tags`) ;
   - proposer les tags existants dans un `Picker`.
4. Chaque filtre propose une option « Tous », qui le désactive.

Critères d'acceptation :
- La recherche par mots-clés trouve un rêve par son récit, un personnage ou un tag, sans tenir compte des accents ni de la casse.
- Les filtres se combinent avec la recherche et entre eux.
- Le filtre par tag ne propose que des tags utilisés par au moins un rêve.

### 7.4 Exigences transversales

- `npx tsc --noEmit` et `npx expo lint` ne signalent aucune erreur.
- Le code est commenté : rôle de chaque fichier, de chaque fonction du repository et des passages non évidents.
- L'application reste lisible en mode clair et en mode sombre.
- Chaque fonctionnalité est vérifiée sur un **appareil réel**, avec Expo Go.
- Toute bibliothèque ajoutée est installée avec `npx expo install` et fonctionne dans Expo Go.

## 8. Bonus (3 points au barème)

Un bonus complet et soigné rapporte jusqu'à 1,5 point : la note maximale suppose donc **au moins deux bonus aboutis**. Chaque bonus réalisé est présenté dans le rapport (README).

| Bonus | Description |
|---|---|
| Statistiques | Un écran récapitulatif : répartition par type et par tonalité, tags les plus fréquents, fréquence des rêves lucides dans le temps. |
| Rappels | Une notification quotidienne invitant l'utilisateur à noter ses rêves au réveil, à une heure réglable. |
| Export et partage | Exporter un rêve ou tout le journal pour le partager ou le sauvegarder. |
| API publique | Enrichir un rêve avec des données externes, par exemple la météo de la nuit du rêve. |
| Évolution du modèle | Ajouter un champ (lieu, qualité du sommeil, signification personnelle…) sans perdre les données existantes (migration `user_version` 2). |
| Interface et ergonomie | Améliorer nettement l'expérience : écran de lecture d'un rêve, mise en page, icônes par type de rêve, retours visuels ou haptiques. |

**Point d'attention** : avant d'adopter une bibliothèque, vérifier dans sa documentation qu'elle fonctionne dans **Expo Go**. Certaines exigent une compilation de l'application (*development build*), ce qui sort du cadre du projet.

## 9. Commandes utiles

```bash
npx expo login          # une seule fois (même compte qu'Expo Go)
npx expo start          # QR code : a = émulateur Android, w = web, r = recharger
npx tsc --noEmit        # vérifie le typage TypeScript
npx expo lint           # analyse le code
npx expo-doctor         # vérifie dépendances et configuration
npx expo install <lib>  # installer une bibliothèque compatible avec la version d'Expo
```

La version web n'est qu'une aide : le comportement de référence est celui observé **sur un appareil réel**.

## 10. Checklist avant l'envoi

- [x] `npx tsc --noEmit` et `npx expo lint` sans erreur (vérifié le 2026-12-18 ; à refaire avant le rendu)
- [x] Un rêve saisi reste dans le Journal après fermeture complète de l'application (testé sur téléphone, 2026-12-17)
- [x] « Vol » et « VOL » partagent le même tag (testé sur téléphone, 2026-12-17 : un seul tag, libellé du premier saisi)
- [x] Aucun SQL dans les écrans, uniquement des requêtes paramétrées dans le repository (vérifié par recherche dans `src/app`, `components`, `hooks`, `lib`, 2026-12-18)
- [x] `src/storage/dream-storage.ts` supprimé (2026-12-17)
- [x] Modification (avec tags) et suppression (avec confirmation) fonctionnent (testé sur téléphone, 2026-12-18)
- [x] Recherche par mots-clés (sans accents ni casse) et les trois filtres combinables, avec « Tous » (testé sur téléphone, 2026-12-18)
- [x] Le filtre par tag ne propose que des tags utilisés (`listTags` ; tag fantôme réinitialisé)
- [x] Mode clair et mode sombre lisibles (captures des 6 écrans en clair et en sombre, 2026-12-18)
- [ ] Au moins 2 bonus aboutis — **non fait, décision de Yann (2026-12-18) : un seul bonus (interface et ergonomie)**
- [x] Tout testé sur un appareil réel avec Expo Go (2026-12-18)
- [x] Code commenté (en-tête de chaque fichier, rôle de chaque fonction du repository, 2026-12-18)
- [x] README complet : lancement, structure et schéma de la base, choix et difficultés, captures dans `docs/captures/` (2026-12-18)
- [x] Historique de commits régulier et explicite, `node_modules` exclu
- [x] Test final (fait par Yann) : `git clone` dans un dossier neuf, `npm install`, `npx expo start`
- [x] Mail envoyé (par Yann) avant dimanche 20 décembre 23h59, objet `[B2DEV - DevMobile] NOM Prénom`, avec le lien du dépôt
