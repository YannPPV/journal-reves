// src/app/dream/[id].tsx
// Écran de modification d'un rêve : lit l'id dans l'URL, charge le rêve,
// pré-remplit le formulaire, puis enregistre les changements.

import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { dreamToInput, getDream, updateDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

export default function DreamSetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();
  const [dream, setDream] = useState<Dream | null>(null);
  // true dès le départ : au premier affichage, le rêve n'est pas encore chargé
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setDream(await getDream(db, id));
      setLoading(false);
    }
    load();
  }, [db, id]);

  // Le texte doit toujours être dans un <Text> ; Screen n'est qu'un conteneur.
  if (loading) {
    return (
      <Screen>
        <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 32 }}>
          Chargement…
        </Text>
      </Screen>
    );
  }
  if (!dream) {
    return (
      <Screen>
        <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 32 }}>
          Ce rêve semble ne pas exister.
        </Text>
      </Screen>
    );
  }

  const editDream = dreamToInput(dream);

  return (
    <Screen>
      <DreamForm
        initialValue={editDream}
        onSubmit={async (input) => {
          await updateDream(db, id, input);
          router.back();
        }}
      />
    </Screen>
  );
}
