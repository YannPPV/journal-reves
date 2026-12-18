// src/components/DreamCard.tsx
// Une ligne de la « frise » : la date à gauche (sur un trait vertical) et la carte du rêve à droite
// (type, tonalité, clarté, début du récit, tags). Utilisée par le Journal (DreamList) et l'Accueil.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { formatDateParts } from '@/lib/text';
import { DREAM_TYPE_LABELS, TONE_LABELS, type Dream } from '@/types/dream';

type Props = {
  dream: Dream;
  /** Affiche la date (false : même jour que le rêve précédent, la colonne garde sa largeur). */
  showDate?: boolean;
  /** Trait vertical de la frise derrière la date (inutile pour une carte seule). */
  showLine?: boolean;
  onPress?: () => void;
};

export default function DreamCard({ dream, showDate = true, showLine = true, onPress }: Props) {
  const theme = useTheme();
  const date = formatDateParts(dream.dreamDate);
  const tags = dream.tags.map((tag) => `#${tag.label}`).join(' ');

  return (
    <View style={styles.row}>
      {showLine && <View style={[styles.line, { backgroundColor: theme.border }]} />}

      {/* Colonne de date : son fond masque le trait derrière le texte. */}
      <View style={[styles.dateColumn, { backgroundColor: theme.background }]}>
        {showDate && (
          <>
            <Text style={[styles.weekday, { color: theme.textSecondary }]}>{date.weekday}</Text>
            <Text style={[styles.day, { color: theme.accent }]}>{date.day}</Text>
            <Text style={[styles.month, { color: theme.textSecondary }]}>{date.month}</Text>
          </>
        )}
      </View>

      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.meta, { color: theme.textSecondary }]}>
            <Text style={[styles.type, { color: theme.accent }]}>{DREAM_TYPE_LABELS[dream.type]}</Text>
            {` · ${TONE_LABELS[dream.tone]}`}
          </Text>
          {/* Clarté en 5 points : « ●●●○○ » (les points éteints sont plus pâles). */}
          <Text style={[styles.dots, { color: theme.accent }]}>
            {'●'.repeat(dream.clarity)}
            <Text style={{ color: theme.dotOff }}>{'●'.repeat(5 - dream.clarity)}</Text>
          </Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {dream.text}
        </Text>
        {tags ? <Text style={[styles.tags, { color: theme.textSecondary }]}>{tags}</Text> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingBottom: 14 },
  line: { position: 'absolute', left: 25, top: 0, bottom: 0, width: 2 },
  dateColumn: { width: 52, alignItems: 'center', alignSelf: 'flex-start', paddingTop: 2, paddingBottom: 6 },
  weekday: { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  day: { fontSize: 26, lineHeight: 30, fontWeight: '600' },
  month: { fontSize: 11 },
  card: { flex: 1, borderRadius: 16, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { fontSize: 12 },
  type: { fontWeight: '600' },
  dots: { fontSize: 9, letterSpacing: 2 },
  title: { fontSize: 15, lineHeight: 21, fontWeight: '500' },
  tags: { fontSize: 12 },
});
