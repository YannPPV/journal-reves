# EVALUATION.md — Développement Environnement Mobile : Projet évalué

> Fichier de référence pour Claude Code. Il recense toutes les consignes de l'évaluation.
> **Instructions pour Claude Code :** connais ces consignes, vérifie-les quand Yann code, et rappelle-lui proactivement
> toute consigne non respectée ou oubliée (critères d'acceptation, exigences transversales, livrables, barème).
> Avant chaque rendu ou fin de session, passe la checklist de la section 8 en revue et signale ce qui manque.
> Source : page Notion du sujet (https://erratic-sprite-cd0.notion.site/D-veloppement-Environnement-Mobile-Projet-Evalu-42ae9cd265cb805292f5d65e6d7d9c8c).

## 0. Informations générales

| Élément | Valeur |
|---|---|
| Enseignant | Julien Couraud — julien.couraud@reseau-cd.net |
| École / Promo | EPSI Bordeaux — B2 |
| Année scolaire | 2026/2027 |
| Durée | 18 h |
| Type | **Projet individuel** |
| Date limite | **Non renseignée sur la page Notion** (champ vide) — à confirmer auprès de l'enseignant |

## 1. Présentation du projet

Journal de rêves mobile (Expo / React Native). Le projet prolonge le TD : les données passent dans une base relationnelle SQLite locale, et chaque rêve peut être **modifié, supprimé et retrouvé** grâce à une recherche et à des filtres.

### Compétences évaluées

1. Structurer des données dans une base SQLite locale et les manipuler en SQL.
2. Isoler l'accès aux données dans une couche dédiée (repository).
3. Mettre en œuvre un parcours complet CRUD.
4. Concevoir une navigation avec paramètres (écran de détail d'un élément).
5. Réutiliser et adapter des composants et des exemples existants à un nouveau contexte.
6. Produire un code typé, lisible et commenté, et le documenter.

## 2. Point de départ

- Le projet part du socle construit à la fin du TD. Il doit fonctionner, et `npx tsc --noEmit` comme `npx expo lint` ne doivent signaler **aucune erreur avant de commencer**.
- Quatre fichiers fournis comme exemples de référence (les parties « À compléter » sont à écrire en s'inspirant du code environnant) :

| Fichier | Statut | Rôle |
|---|---|---|
| `src/data/database.ts` | Complet | Schéma de la base et migrations |
| `src/app/_layout.tsx` | Partiel | Ouverture de la base au démarrage de l'application |
| `src/data/dream-repository.ts` | Partiel | Opérations sur les rêves : création, lecture, recherche… |
| `src/components/DreamFilters.tsx` | Partiel | Barre de recherche et filtres du Journal |

- Ces fichiers s'ajoutent sans casser l'application (elle fonctionne comme à la fin du TD tant que les écrans ne sont pas branchés sur la nouvelle base).
- ⚠️ Les rêves du TD (dans `kv-store`) **ne sont pas transférés** dans SQLite : le journal repart vide.

## 3. Cahier des charges (3 fonctionnalités obligatoires)

### 3.1 Stockage dans une base SQLite

**Notions à maîtriser**
- **Base relationnelle** : 3 tables — `dreams` (un rêve par ligne), `tags` (un tag par ligne, libellé normalisé unique), `dream_tags` (table de liaison many-to-many).
- **Contraintes** garanties par la base : `UNIQUE` sur le libellé normalisé des tags ; `REFERENCES … ON DELETE CASCADE` supprime les liens d'un rêve à sa suppression.
- **Migrations** : `PRAGMA user_version` mémorise la version du schéma ; seules les étapes manquantes sont exécutées au démarrage (évolution sans perte de données).
- **`SQLiteProvider` + `useSQLiteContext()`** : le provider ouvre la base et applique les migrations avant d'afficher l'app ; les composants récupèrent la base via le hook.
- **Repository** : toutes les requêtes SQL dans `dream-repository.ts` ; les écrans appellent des fonctions (`createDream`, `searchDreams`…) et **n'écrivent jamais de SQL**.
- **Requêtes paramétrées** : valeurs passées via `?`, **jamais concaténées** dans le SQL (protection contre les injections).
- **Transactions** : `withTransactionAsync` — tout ou rien ; un rêve n'est jamais enregistré sans ses tags.

**Travail demandé**
1. Remplacer `src/app/_layout.tsx` par la version fournie.
2. Brancher l'écran **Nouveau rêve** sur `createDream`, à la place de `addDream`.
3. Brancher l'écran **Journal** sur `searchDreams`, à la place de `listDreams`.
4. Supprimer `src/storage/dream-storage.ts` lorsqu'il n'est plus utilisé.

**Critères d'acceptation**
- Un rêve saisi apparaît dans le Journal et y reste après la fermeture de l'application.
- Deux rêves partageant un tag écrit différemment (« Vol », « VOL ») partagent le **même tag en base**.
- **Aucun écran ne contient de requête SQL.**

### 3.2 Modification et suppression d'un rêve

**Notions à maîtriser**
- **Route dynamique** : `src/app/dream/[id].tsx` ↔ `/dream/<identifiant>` ; paramètre lu avec `useLocalSearchParams()`.
- **Navigation avec paramètres** : `router.push` empile un écran, `router.back()` revient en arrière.
- **Réutilisation de composants** : `DreamForm` accepte `initialValue` et `submitLabel` (même formulaire pour création et modification) ; `DreamList` accepte `onPressDream`.

**Éléments de syntaxe fournis**
```tsx
// Lire le paramètre d'une route dynamique (src/app/dream/[id].tsx)
const { id } = useLocalSearchParams<{ id: string }>();

// Ouvrir l'écran d'un rêve depuis une liste
router.push({ pathname: '/dream/[id]', params: { id: dream.id } });

// Déclarer un écran dans la pile, avec le titre de son en-tête (_layout.tsx)
<Stack.Screen name="dream/[id]" options={{ title: 'Modifier le rêve' }} />
```

**Travail demandé**
1. Dans `dream-repository.ts`, écrire `updateDream`, `deleteDream` et `dreamToInput` (en s'inspirant de `createDream` et `getDream`). La modification met à jour le rêve **et ses tags, dans une transaction**.
2. Créer l'écran `src/app/dream/[id].tsx` : charge le rêve, affiche `DreamForm` pré-rempli, enregistre, puis revient au Journal.
3. Ouvrir cet écran au toucher d'un rêve dans le Journal.
4. Déclarer l'écran dans `src/app/_layout.tsx`, avec un titre.
5. Proposer la suppression depuis cet écran, **avec confirmation** avant suppression définitive.

**Critères d'acceptation**
- Le formulaire de modification affiche **toutes** les valeurs du rêve, y compris date, personnages et tags.
- Les modifications (notamment ajout/retrait de tags) sont visibles dans le Journal dès le retour sur l'écran.
- Une suppression demande une confirmation, puis le rêve disparaît du Journal.

⚠️ **Point d'attention** : `Alert.alert` n'a pas d'effet sur le web. Utiliser une confirmation dans l'écran lui-même (ex. bouton qui demande un second appui), qui fonctionne sur toutes les plateformes.

### 3.3 Recherche et filtres

**Notions à maîtriser**
- **Recherche par mots-clés** : `searchDreams` gère déjà `query`. `search_text` réunit récit, personnages et tags sous forme normalisée (minuscules, sans accents) ; chaque mot doit y apparaître (`LIKE '%mot%'`) → « lycee » trouve « lycée ».
- **Construction dynamique de requête** : chaque filtre actif ajoute une condition à `where` et sa valeur à `params`, reliées par `AND`. Un filtre absent n'ajoute rien.
- **Sous-requête** pour le filtre par tag :
  ```sql
  SELECT * FROM table_a
  WHERE id IN (SELECT a_id FROM table_liaison WHERE b_id = ?)
  ```
- **Rechargement** : le Journal relance la recherche quand un filtre change → les filtres sont dans les dépendances du `useCallback` passé à `useFocusEffect`.

**Travail demandé**
1. Afficher `DreamFilters` au-dessus de la liste du Journal et relancer la recherche à chaque changement de filtre.
2. Ajouter les filtres par **type de rêve** et par **tonalité** (en reprenant les `Picker` de `DreamForm`).
3. Ajouter le filtre par **tag** :
   - écrire `listTags` dans le repository (tags utilisés par au moins un rêve, triés par libellé) ;
   - ajouter le critère `tagId` à `searchDreams` (sous-requête sur `dream_tags`) ;
   - proposer les tags existants dans un `Picker`.
4. Chaque filtre propose une option **« Tous »** qui le désactive.

**Critères d'acceptation**
- La recherche par mots-clés trouve un rêve par son récit, un personnage ou un tag, sans tenir compte des accents ni de la casse.
- Les filtres se combinent avec la recherche et entre eux.
- Le filtre par tag ne propose que des tags utilisés par au moins un rêve.

### 3.4 Exigences transversales

- `npx tsc --noEmit` et `npx expo lint` : **aucune erreur**.
- Code **commenté** : rôle de chaque fichier, de chaque fonction du repository, et des passages non évidents.
- Application **lisible en mode clair et sombre**.
- Chaque fonctionnalité **vérifiée sur appareil réel avec Expo Go**.
- Toute bibliothèque ajoutée est installée avec `npx expo install` et **fonctionne dans Expo Go**.

## 4. Bonus (3 points max)

Un bonus complet et soigné rapporte **jusqu'à 1,5 point** → la note max suppose **au moins deux bonus aboutis**. Chaque bonus réalisé est **présenté dans le rapport**.

| Bonus | Description | Pistes techniques |
|---|---|---|
| Statistiques | Écran récapitulatif : répartition par type et tonalité, tags les plus fréquents, fréquence des rêves lucides dans le temps | SQL `GROUP BY` / `COUNT` ; nouvel onglet ; graphiques simples avec des `View` proportionnées |
| Rappels | Notification quotidienne invitant à noter ses rêves au réveil, heure réglable | `expo-notifications` : notifications locales planifiées (push indisponible dans Expo Go) |
| Export et partage | Exporter un rêve ou tout le journal | API `Share` de React Native (texte) ; `expo-file-system` + `expo-sharing` (JSON) |
| API publique | Enrichir un rêve avec des données externes (ex. météo de la nuit) | Open-Meteo (gratuit, sans clé, historique). **Mentionner la source (licence CC BY 4.0)** |
| Évolution du modèle | Ajouter un champ (lieu, qualité du sommeil, signification personnelle…) sans perdre les données | Nouvelle étape de migration (`version < 2`) dans `database.ts` ; mettre à jour type, formulaire, repository, affichage |
| Interface et ergonomie | Améliorer nettement l'expérience : écran de lecture, mise en page, icônes par type, retours visuels/haptiques | Composants Expo UI, `expo-symbols`, `expo-haptics` |

⚠️ Avant d'adopter une bibliothèque, vérifier dans sa doc qu'elle fonctionne **dans Expo Go** (pas de development build dans le cadre du projet).

## 5. Livrables

### Code source
- Dépôt Git (GitHub ou GitLab), **public ou partagé avec l'enseignant**.
- Historique de commits **régulier et explicite**.
- `node_modules` exclu du dépôt (`.gitignore` du projet le prévoit déjà).
- Après clonage : `npm install` puis `npx expo start` **doivent suffire** à lancer l'application.

### Rapport = `README.md` à la racine du dépôt
Documentation technique contenant :
1. **Lancement** : prérequis et commandes d'installation / lancement.
2. **Structure et architecture** : organisation des dossiers, rôle de chaque partie (écrans, composants, repository, base), **schéma de la base**.
3. **Choix de conception et fonctionnalités** : fonctionnalités obligatoires et bonus réalisés, choix techniques et justifications, difficultés rencontrées.
4. **Captures d'écran** dans `docs/captures/`, intégrées au README : formulaire, Journal, filtres, modification, suppression, **chaque bonus**, **mode clair et mode sombre**.

### Modalités de rendu
- **Date limite** : non renseignée (à confirmer).
- **Envoi par e-mail** à `julien.couraud@reseau-cd.net`.
- **Objet** : `[B2DEV - DevMobile] NOM Prénom`
- **Contenu** : le lien du dépôt Git.

## 6. Barème (/20)

| Critère | Points | Attendus |
|---|---|---|
| Stockage SQLite | 3 | Écrans branchés sur le repository ; données conservées ; tags partagés en base ; aucun SQL dans les écrans |
| Modification et suppression | 4 | Repository complété (`updateDream`, `deleteDream`, `dreamToInput`) ; route dynamique ; formulaire pré-rempli et réutilisé ; mise à jour des tags ; suppression avec confirmation |
| Recherche et filtres | 3 | Recherche intégrée au Journal ; filtres type, tonalité, tag ; filtres combinables ; option « Tous » |
| Qualité du code | 3 | Aucune erreur tsc ni lint ; typage rigoureux ; organisation claire ; commentaires utiles ; historique Git |
| Interface et expérience utilisateur | 2 | Lisibilité clair/sombre ; cohérence visuelle ; messages d'erreur et retours utilisateur ; fonctionnement sur appareil réel |
| Rapport | 2 | README complet : lancement, architecture, choix de conception, captures |
| Bonus | 3 | Jusqu'à 1,5 pt par bonus complet et soigné, plafonné à 3 |
| **Total** | **20** | |

🚫 **Éliminatoire** : une fonctionnalité qui ne peut pas être testée parce que l'application ne démarre pas après `npm install` + `npx expo start` **ne rapporte aucun point**.

## 7. Règles de travail pour Claude Code

- Aucune requête SQL dans les écrans/composants : tout passe par `dream-repository.ts`.
- Requêtes toujours paramétrées (`?`), jamais de concaténation de valeurs.
- Écritures multi-tables dans `withTransactionAsync`.
- Typage strict, code commenté (rôle du fichier, de chaque fonction du repository, passages non évidents).
- Confirmation de suppression dans l'écran, pas via `Alert.alert` seul.
- Nouvelle dépendance : `npx expo install` + vérification de compatibilité Expo Go.
- Avant chaque commit significatif : `npx tsc --noEmit` et `npx expo lint`. Commits fréquents et explicites.
- Le projet est individuel et noté sur la compréhension : proposer des explications, ne pas livrer du code opaque.

## 8. Checklist de suivi

**Socle**
- [x] `tsc` et `lint` sans erreur au départ (vérifié)
- [ ] Les 4 fichiers fournis ajoutés au projet (3/4 : `database.ts`, `_layout.tsx`, `dream-repository.ts` ; manque `DreamFilters.tsx`)

**2.1 Stockage SQLite (3 pts)**
- [x] `_layout.tsx` remplacé par la version fournie
- [ ] Nouveau rêve → `createDream`
- [ ] Journal → `searchDreams`
- [ ] `src/storage/dream-storage.ts` supprimé
- [ ] Rêve conservé après fermeture de l'app
- [ ] « Vol » / « VOL » = même tag en base
- [ ] Aucun SQL dans les écrans

**2.2 Modification / suppression (4 pts)**
- [ ] `updateDream` (transaction, tags inclus)
- [ ] `deleteDream`
- [ ] `dreamToInput`
- [ ] `src/app/dream/[id].tsx` (formulaire pré-rempli : date, personnages, tags)
- [ ] Ouverture au toucher depuis le Journal
- [ ] Écran déclaré dans `_layout.tsx` avec un titre
- [ ] Suppression avec confirmation (compatible web)
- [ ] Journal à jour au retour (tags ajoutés/retirés)

**2.3 Recherche et filtres (3 pts)**
- [ ] `DreamFilters` affiché dans le Journal, relance à chaque changement
- [ ] Filtre type + option « Tous »
- [ ] Filtre tonalité + option « Tous »
- [ ] `listTags` + critère `tagId` (sous-requête) + Picker + option « Tous »
- [ ] Recherche insensible aux accents/casse (récit, personnage, tag)
- [ ] Filtres combinables entre eux et avec la recherche

**2.4 Transversal**
- [ ] `npx tsc --noEmit` OK
- [ ] `npx expo lint` OK
- [ ] Code commenté
- [ ] Mode clair et sombre lisibles
- [ ] Testé sur appareil réel (Expo Go)
- [ ] Libs installées via `npx expo install`, compatibles Expo Go

**Bonus (≥ 2 aboutis pour 3 pts)**
- [ ] Bonus 1 : ______
- [ ] Bonus 2 : ______

**Livrables**
- [ ] Dépôt Git public ou partagé, commits réguliers
- [ ] `node_modules` ignoré
- [ ] `npm install` + `npx expo start` suffisent au lancement
- [ ] README : lancement
- [ ] README : structure, architecture, schéma de la base
- [ ] README : choix de conception, bonus, difficultés
- [ ] Captures dans `docs/captures/` (formulaire, Journal, filtres, modification, suppression, bonus, clair/sombre) intégrées au README
- [ ] Date limite confirmée auprès de l'enseignant
- [ ] E-mail envoyé à julien.couraud@reseau-cd.net, objet `[B2DEV - DevMobile] NOM Prénom`, avec le lien du dépôt
