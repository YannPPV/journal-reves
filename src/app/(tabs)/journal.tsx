// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves enregistrés.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import {
  listTags,
  searchDreams,
  type DreamFilters as Filters,
} from '@/data/dream-repository';
import type { Dream, Tag } from '@/types/dream';

export default function JournalScreen() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]); // tags proposés par le filtre
  const [filters, setFilters] = useState<Filters>({}); // {} = aucun filtre
  const [refreshing, setRefreshing] = useState(false);
  const db = useSQLiteContext();

  // `filters` est une dépendance : quand un filtre change, `load` change,
  // et useFocusEffect relance la recherche.
  const load = useCallback(async () => {
    try {
      setDreams(await searchDreams(db, filters));
    } catch (error) {
      console.error(error);
    }
  }, [db, filters]);

  // useFocusEffect : recharge la liste à chaque fois que l'onglet redevient visible
  // (par exemple après l'ajout d'un rêve dans l'autre onglet).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Effet séparé pour les tags : ils ne dépendent pas des filtres, donc on ne
  // les recharge qu'au retour sur l'onglet (un rêve a pu créer ou libérer un tag).
  useFocusEffect(
    useCallback(() => {
      listTags(db)
        .then((list) => {
          setTags(list);
          // Tag « fantôme » : si le tag filtré n'est plus utilisé par aucun rêve
          // (dernier rêve supprimé), on retire ce filtre (retour à « Tous »).
          setFilters((f) =>
            f.tagId && !list.some((tag) => tag.id === f.tagId)
              ? { ...f, tagId: undefined }
              : f,
          );
        })
        .catch(console.error);
    }, [db]),
  );

  return (
    <Screen>
      <ScreenTitle>Journal</ScreenTitle>
      <DreamFilters value={filters} onChange={setFilters} tags={tags} />
      <DreamList
        dreams={dreams}
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await load();
          setRefreshing(false);
        }}
        onPressDream={(dream) => router.push({ pathname: '/dream/[id]', params: { id: dream.id } })}
      />
    </Screen>
  );
}
