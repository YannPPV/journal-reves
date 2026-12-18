// src/app/dream/[id].tsx
// Écran de modification d'un rêve : lit l'id dans l'URL, charge le rêve,
// pré-remplit le formulaire, puis enregistre les changements.
// Permet aussi de supprimer le rêve, après confirmation dans une boîte de dialogue (ConfirmModal).

import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

import { BackHeader } from '@/components/BackHeader';
import { ConfirmModal } from '@/components/ConfirmModal';
import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { deleteDream, dreamToInput, getDream, updateDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

export default function DreamSetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();
  const [dream, setDream] = useState<Dream | null>(null);
  // true dès le départ : au premier affichage, le rêve n'est pas encore chargé
  const [loading, setLoading] = useState(true);
  // Suppression : la boîte de confirmation est-elle ouverte ? une suppression est-elle en cours ?
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      setDream(await getDream(db, id));
      setLoading(false);
    }
    load();
  }, [db, id]);

  if (loading) {
    return (
      <Screen>
      <BackHeader title="Modifier le rêve" />
        <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 32 }}>
          Chargement…
        </Text>
      </Screen>
    );
  }
  if (!dream) {
    return (
      <Screen>
      <BackHeader title="Modifier le rêve" />
        <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 32 }}>
          Ce rêve semble ne pas exister.
        </Text>
      </Screen>
    );
  }

  const editDream = dreamToInput(dream);

  // Appelée quand l'utilisateur confirme dans la boîte : supprime en base, puis revient au Journal.
  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteDream(db, id);
      router.back(); // le Journal se recharge tout seul (useFocusEffect)
    } catch (e) {
      console.error(e);
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  return (
    <Screen>
      <BackHeader title="Modifier le rêve" />
      <DreamForm
        initialValue={editDream}
        onSubmit={async (input) => {
          await updateDream(db, id, input);
          router.back();
        }}
        // Dans le même défilement que le formulaire (comme « Nouveau rêve »), pas collé en bas de l'écran.
        // Ouvre seulement la boîte de confirmation : rien n'est supprimé à ce stade.
        footer={
          <Pressable
            accessibilityRole="button"
            onPress={() => setConfirmOpen(true)}
            style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: theme.error, fontSize: 16, fontWeight: '600' }}>Supprimer ce rêve</Text>
          </Pressable>
        }
      />

      <ConfirmModal
        visible={confirmOpen}
        title="Supprimer ce rêve ?"
        message="Cette action est définitive : le rêve et ses liens avec ses tags seront effacés."
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </Screen>
  );
}
