// src/components/DreamList.tsx
// Liste des rêves en « frise » (maquette) : une DreamCard par rêve.
// Utilise FlatList, le composant de liste de React Native :
// il n'affiche que les lignes visibles et gère le « tirer pour rafraîchir ».

import { FlatList, StyleSheet, Text } from 'react-native';

import DreamCard from '@/components/DreamCard';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

type Props = {
  dreams: Dream[];
  /** Optionnel : action au toucher d'un rêve (ex. ouvrir l'écran de modification). */
  onPressDream?: (dream: Dream) => void;
  /** Optionnel : « tirer pour rafraîchir ». */
  refreshing?: boolean;
  onRefresh?: () => void;
};

/** Clé du jour calendaire d'une date ISO (ignore l'heure) : deux rêves du même jour ont la même clé. */
function dayKey(iso: string): string {
  return new Date(iso).toDateString();
}

export default function DreamList({ dreams, onPressDream, refreshing = false, onRefresh }: Props) {
  const theme = useTheme();

  return (
    <FlatList
      data={dreams}
      keyExtractor={(dream) => dream.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          Aucun rêve pour le moment.
        </Text>
      }
      renderItem={({ item, index }) => (
        <DreamCard
          dream={item}
          // Même jour que le rêve précédent (la liste est triée par date) : date non répétée.
          showDate={!(index > 0 && dayKey(dreams[index - 1].dreamDate) === dayKey(item.dreamDate))}
          onPress={onPressDream ? () => onPressDream(item) : undefined}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 32 },
});
