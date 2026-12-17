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

## Mes choix

À compléter à chaque décision, avec ce modèle :

```markdown
### AAAA-MM-JJ — Titre du choix
- **Décision :**
- **Pourquoi :**
- **Alternatives écartées :**
- **Fichiers concernés :**
```

### 2026-12-17 — Écrans branchés sur SQLite avec `useSQLiteContext()`
- **Décision :** chaque écran récupère la base avec `useSQLiteContext()` et la passe en premier paramètre aux fonctions du repository (`createDream(db, input)`, `searchDreams(db)`). Dans le Journal, `db` est dans les dépendances du `useCallback` de `load`. L'ancien `dream-storage.ts` est supprimé.
- **Pourquoi :** un hook ne peut être appelé que dans un composant, pas dans le repository. En passant `db` en paramètre, le repository reste de simples fonctions, sans React. Les écrans n'écrivent aucun SQL.
- **Alternatives écartées :** appeler le hook dans le repository (impossible hors composant) ; ouvrir la base à la main dans chaque écran (plusieurs connexions, migrations non garanties).
- **Fichiers concernés :** `src/app/(tabs)/index.tsx`, `src/app/(tabs)/journal.tsx`, `src/app/_layout.tsx`, `src/data/dream-repository.ts`.

### 2026-12-16 — Méthode de travail avec l'IA
- **Décision :** l'agent explique l'étape, je propose mon approche, puis il code par petits morceaux commentés. J'écris parfois moi-même ; la répartition pourra changer.
- **Pourquoi :** le projet est noté sur la compréhension, et le délai est serré.
- **Alternatives écartées :** pour l'instant, écrire tout le code seul.
- **Fichiers concernés :** tout le projet.
