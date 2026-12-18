// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » : le formulaire de saisie.

import { router } from 'expo-router';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { createDream } from '@/data/dream-repository';
import { useSQLiteContext } from 'expo-sqlite';

export default function NewDreamScreen() {
  const db = useSQLiteContext();
  return (
    <Screen>
      <ScreenTitle>Nouveau rêve</ScreenTitle>
      <DreamForm
        onSubmit={async (input) => {
          await createDream(db, input);
          router.navigate('/journal'); // affiche le journal après l'enregistrement
        }}
      />
    </Screen>
  );
}