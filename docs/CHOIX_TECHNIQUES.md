# CHOIX_TECHNIQUES.md — Journal des choix techniques

Tous les choix techniques du projet, au fur et à mesure. Sert de base à la partie « Choix de conception » du [README](../README.md).
Voir aussi : [EVALUATION.md](EVALUATION.md) (consignes) · [CURRENTS.md](CURRENTS.md) (état) · [AGENTS.md](../AGENTS.md) (règles).

## Choix imposés par le sujet ou fournis par l'enseignant

Ils ne viennent pas de moi, mais je dois savoir les expliquer.

| Choix | À quoi ça sert | Alternative écartée | Fichiers |
|---|---|---|---|
| Expo SDK 58 + Expo Router, testé dans Expo Go | Une route par fichier, test direct sur le téléphone | Development build (hors cadre) | `src/app/` |
| Base SQLite à la place de `kv-store` | Données reliées entre elles, filtrables en SQL | Tout relire et filtrer en JavaScript | `src/data/database.ts` |
| Repository : tout le SQL au même endroit | Les écrans ne dépendent pas de la forme de la base | SQL écrit dans les écrans | `src/data/dream-repository.ts` |
| Requêtes paramétrées (`?`) | Empêche l'injection SQL | Concaténer les valeurs dans la requête | `dream-repository.ts` |
| Transactions (`withTransactionAsync`) | Un rêve n'est jamais enregistré sans ses tags | Requêtes indépendantes | `dream-repository.ts` |
| Table de liaison `dream_tags` | Relation plusieurs à plusieurs entre rêves et tags | Liste de tags dans une colonne de `dreams` | `database.ts` |
| `tags.normalized` en `UNIQUE` | « Vol » et « VOL » donnent un seul tag, garanti par la base | Vérifier les doublons dans le code seulement | `database.ts` |
| `ON DELETE CASCADE` sur `dream_tags.dream_id` | Supprimer un rêve supprime ses liaisons | Les supprimer à la main | `database.ts` |
| Colonne `search_text` normalisée | Recherche sans accents ni casse | Normaliser chaque rêve à chaque recherche | `database.ts`, `dream-repository.ts` |
| Personnages stockés en JSON | Liste simple, sans table ni filtre dédiés | Une table `characters` | `database.ts` |
| Migrations avec `PRAGMA user_version` | Faire évoluer le schéma sans perdre les données | Recréer la base | `database.ts` |
| `DreamForm` réutilisé pour la modification (`initialValue`, `submitLabel`) et `onPressDream` dans `DreamList` | Un seul formulaire pour créer et modifier ; la liste reste indépendante de la navigation. Demandé par le sujet (section 7.2) | Un second formulaire dédié à la modification | `DreamForm.tsx`, `DreamList.tsx`, `src/app/dream/[id].tsx` |
| Écrans branchés avec `useSQLiteContext()`, `db` passé en premier paramètre au repository | Un hook ne s'appelle que dans un composant ; le repository reste de simples fonctions. Imposé par la signature des fonctions fournies (étape 1 : j'ai branché `index.tsx` et `journal.tsx`, supprimé `dream-storage.ts`) | Appeler le hook dans le repository (impossible) | `(tabs)/index.tsx`, `(tabs)/journal.tsx`, `_layout.tsx` |
| Filtres type / tonalité / tag dans `searchDreams` (une condition par filtre, reliées par `AND`) ; filtre par tag en sous-requête `IN (SELECT …)` ; `DreamFilters` affiché dans le Journal (étape 3) | Les filtres se combinent entre eux et avec la recherche en une seule requête paramétrée ; la sous-requête garde tous les tags du rêve dans le résultat (un `JOIN` filtrerait aussi les tags affichés) | Filtrer le tableau déjà chargé en JavaScript (`.filter()` sur le state) : écarté car le sujet demande les conditions dans `searchDreams` | `dream-repository.ts`, `DreamFilters.tsx`, `(tabs)/journal.tsx` |

## Mes choix

À compléter à chaque décision, avec ce modèle :

```markdown
### AAAA-MM-JJ — Titre du choix
- **Décision :**
- **Pourquoi :**
- **Alternatives écartées :**
- **Fichiers concernés :**
```

### 2026-12-16 — Méthode de travail avec l'IA
- **Décision :** l'agent explique l'étape, je propose mon approche, puis il code par petits morceaux commentés. J'écris parfois moi-même ; la répartition pourra changer.
- **Pourquoi :** le projet est noté sur la compréhension, et le délai est serré.
- **Alternatives écartées :** pour l'instant, écrire tout le code seul.
- **Fichiers concernés :** tout le projet.

### 2026-12-17 — `deleteDream` sans transaction explicite
- **Décision :** `deleteDream` fait un simple `db.runAsync('DELETE FROM dreams WHERE id = ?', id)`, sans `withTransactionAsync`.
- **Pourquoi :** un seul `DELETE` est une seule instruction, donc déjà atomique (SQLite l'enveloppe dans une transaction implicite). Le nettoyage de `dream_tags` est fait par `ON DELETE CASCADE` (avec `PRAGMA foreign_keys = ON`), dans la même instruction. Une transaction explicite ne sert que pour plusieurs instructions, comme dans `createDream` et `updateDream` (écriture du rêve puis de ses tags).
- **Alternatives écartées :** envelopper le `DELETE` dans `withTransactionAsync` pour être cohérent avec les deux autres fonctions (sans effet ici) ; supprimer les liens `dream_tags` à la main (inutile avec la cascade).
- **Fichiers concernés :** `src/data/dream-repository.ts`, `src/data/database.ts` (cascade).

### 2026-12-17 — État `loading` séparé de `dream` dans l'écran de modification
- **Décision :** l'écran `dream/[id].tsx` a deux états : `loading` (booléen, `true` au départ) et `dream` (`Dream | null`). Le rendu distingue trois cas : chargement, rêve introuvable, formulaire.
- **Pourquoi :** le code est plus lisible et plus compréhensible. Chaque état a un sens clair, alors qu'avec une seule variable `dream`, « pas encore chargé » et « introuvable » se confondent.
- **Alternatives écartées :** une seule variable à trois valeurs (`undefined` = pas chargé, `null` = introuvable, `Dream` = chargé) : moins de code, mais plus subtil à relire.
- **Fichiers concernés :** `src/app/dream/[id].tsx`.

### 2026-12-17 — `router.back()` après l'enregistrement d'une modification
- **Décision :** après `updateDream`, l'écran appelle `router.back()` pour revenir au Journal.
- **Pourquoi :** la navigation reste naturelle, sans empiler un écran de plus. Le Journal se recharge tout seul grâce à son `useFocusEffect`.
- **Alternatives écartées :** `router.push('/(tabs)/journal')` : il ajoute le Journal à l'historique, donc un « retour » ramènerait à l'écran de modification.
- **Fichiers concernés :** `src/app/dream/[id].tsx`.

### 2026-12-18 — Confirmation de suppression dans un `Modal`
- **Décision :** un clic sur « Supprimer ce rêve » n'efface rien : il ouvre une boîte de dialogue (composant `ConfirmModal`, basé sur le `Modal` de React Native) avec « Annuler » et « Supprimer ». Le composant est générique (titre, message, libellés en props) ; l'écran possède l'état `confirmOpen`.
- **Pourquoi :** le sujet interdit `Alert.alert` seul, car il ne fait rien sur le web. Un `Modal` marche sur Android, iOS et le web, et se superpose à l'écran en forçant à répondre : c'est ce que les utilisateurs connaissent dans une vraie application. Il suit le thème clair/sombre (`useTheme`) et le bouton retour d'Android annule (`onRequestClose`).
- **Alternatives écartées :** confirmation en ligne dans la page (moins de code mais rendu moins « application », et le changement peut passer inaperçu) ; `Alert.alert` avec repli `window.confirm` sur le web (deux chemins de code à maintenir, et déconseillé par le sujet).
- **Fichiers concernés :** `src/components/ConfirmModal.tsx`, `src/app/dream/[id].tsx`.

### 2026-12-18 — `router.back()` après la suppression
- **Décision :** après `deleteDream`, l'écran appelle `router.back()` pour revenir au Journal.
- **Pourquoi :** même raison que pour la modification : la navigation reste naturelle, sans empiler un écran, et le Journal se recharge tout seul grâce à son `useFocusEffect`, donc le rêve supprimé disparaît de la liste. Rester sur l'écran du rêve n'aurait pas de sens, puisqu'il n'existe plus.
- **Alternatives écartées :** `router.replace('/journal')` (explicite, mais modifie l'historique pour un résultat identique).
- **Fichiers concernés :** `src/app/dream/[id].tsx`.

### 2026-12-18 — Carte de la boîte de confirmation : `Pressable` avec `onPress` vide
- **Décision :** dans `ConfirmModal`, la carte est un `Pressable` avec `onPress={() => {}}`, à l'intérieur du voile sombre qui est lui aussi un `Pressable` (clic = annuler).
- **Pourquoi :** en React Native, un toucher sur un élément non « cliquable » remonte au parent cliquable. Sans ce `Pressable`, un clic sur la carte fermerait la boîte, car il serait compté comme un clic sur le voile (essayé : sans `onPress`, la carte ne réagit plus). Le `onPress` vide ne fait rien : il sert à ce que la carte capte le toucher.
- **Alternatives écartées :** voile et carte frères dans une `View` (voile en `StyleSheet.absoluteFill` derrière la carte, sans `onPress` vide) : plus explicite, mais je garde la version qui fonctionne déjà et que j'ai comprise.
- **Fichiers concernés :** `src/components/ConfirmModal.tsx`.

### 2026-12-18 — `listTags` avec `JOIN` + `DISTINCT`
- **Décision :** `listTags` joint `tags` et `dream_tags` (`JOIN … ON dt.tag_id = t.id`), garde les colonnes `id` et `label` avec `SELECT DISTINCT`, et trie par `label`.
- **Pourquoi :** le `JOIN` écarte les tags orphelins (un tag dont le dernier rêve a été supprimé reste dans `tags`), donc le filtre ne propose que des tags utilisés. `DISTINCT` retire les doublons qu'un `JOIN` produit (un tag utilisé par 3 rêves donnerait 3 lignes). C'est la version la plus simple à expliquer, et le même `JOIN` que `SELECT_DREAMS`.
- **Alternatives écartées :** `WHERE EXISTS (SELECT 1 FROM dream_tags …)` : même résultat, sans doublon à retirer, mais la sous-requête corrélée est moins intuitive à expliquer.
- **Fichiers concernés :** `src/data/dream-repository.ts`.

### 2026-12-18 — Tags chargés dans un `useFocusEffect` séparé
- **Décision :** dans le Journal, la liste des tags (`listTags`) est chargée dans son propre `useFocusEffect`, distinct de celui qui charge les rêves.
- **Pourquoi :** les tags ne dépendent pas des filtres. Ils ne sont donc rechargés qu'au retour sur l'onglet (un rêve a pu créer ou libérer un tag), et non à chaque frappe dans la recherche : moins de requêtes.
- **Alternatives écartées :** charger `listTags` dans le même `load` que `searchDreams` : plus simple (un seul effet), mais la requête serait relancée à chaque changement de filtre pour rien.
- **Fichiers concernés :** `src/app/(tabs)/journal.tsx`.

### 2026-12-18 — Tag « fantôme » : retour automatique à « Tous »
- **Décision :** quand les tags sont rechargés, si le `tagId` du filtre n'existe plus dans la liste (son dernier rêve a été supprimé), on le retire des filtres avec `setFilters((f) => …)`.
- **Pourquoi :** sinon le Journal resterait vide, sans explication, avec un `Picker` qui pointe vers un tag absent. La forme fonctionnelle de `setFilters` évite de mettre `filters` dans les dépendances de l'effet, ce qui le relancerait à chaque changement de filtre (et annulerait l'intérêt de l'effet séparé).
- **Alternatives écartées :** ne rien faire (zéro code, mais journal vide à rechoisir « Tous » à la main).
- **Fichiers concernés :** `src/app/(tabs)/journal.tsx`.

### 2026-12-18 — Constante `ALL` pour l'option « Tous » des `Picker`
- **Décision :** dans `DreamFilters`, l'option « Tous » a la valeur `ALL = 'all'` ; au changement, `ALL` est converti en `undefined` (filtre absent) avant `onChange`.
- **Pourquoi :** un `Picker` renvoie toujours une valeur, et `type: ''` ou `'all'` serait envoyé à la base comme un vrai filtre. La constante nommée se lit toute seule et sert aux trois `Picker`. Aucun risque de collision : les types et tonalités sont fixés, et l'id d'un tag est un UUID.
- **Alternatives écartées :** la chaîne vide `''` (rien à déclarer, mais moins explicite : elle peut passer pour un oubli).
- **Fichiers concernés :** `src/components/DreamFilters.tsx`.
