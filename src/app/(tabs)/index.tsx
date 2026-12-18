// src/app/(tabs)/index.tsx
// Onglet « Accueil » : le titre de l'app, un appel à noter son rêve,
// deux chiffres (rêves notés, dont lucides) et le dernier rêve.

import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import DreamCard from '@/components/DreamCard';
import { Screen } from '@/components/Screen';
import { countDreams, getLatestDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

/** « vendredi 18 décembre » avec la première lettre en majuscule. */
function todayLabel(): string {
  const text = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function HomeScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [stats, setStats] = useState({ total: 0, lucid: 0 });
  const [latest, setLatest] = useState<Dream | null>(null);

  // Recharge à chaque retour sur l'onglet : un rêve a pu être ajouté, modifié ou supprimé ailleurs.
  useFocusEffect(
    useCallback(() => {
      Promise.all([countDreams(db), getLatestDream(db)])
        .then(([counts, dream]) => {
          setStats(counts);
          setLatest(dream);
        })
        .catch(console.error);
    }, [db]),
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.date, { color: theme.textSecondary }]}>{todayLabel()}</Text>
          <Text style={[styles.title, { color: theme.text }]}>Journal de rêves</Text>
        </View>

        {/* Grand appel à l'action : ouvre l'onglet « Nouveau rêve » */}
        <View style={[styles.hero, { backgroundColor: theme.accent }]}>
          <Text style={[styles.moon, { color: theme.onAccent }]}>☾</Text>
          <Text style={[styles.heroTitle, { color: theme.onAccent }]}>Quel rêve as-tu fait cette nuit ?</Text>
          <Text style={[styles.heroText, { color: theme.onAccent }]}>Note-le avant qu’il ne s’efface.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate('/new')}
            style={[styles.heroButton, { backgroundColor: theme.onAccent }]}>
            <Text style={[styles.heroButtonText, { color: theme.accent }]}>Noter mon rêve</Text>
          </Pressable>
        </View>

        {latest ? (
          <>
            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: theme.accent }]}>{stats.total}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  {stats.total > 1 ? 'rêves notés' : 'rêve noté'}
                </Text>
              </View>
              <View style={[styles.separator, { backgroundColor: theme.border }]} />
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: theme.accent }]}>{stats.lucid}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  {stats.lucid > 1 ? 'dont lucides' : 'dont lucide'}
                </Text>
              </View>
            </View>

            <View style={{ gap: 12 }}>
              <View style={styles.latestHeader}>
                <Text style={[styles.latestLabel, { color: theme.textSecondary }]}>Dernier rêve</Text>
                <Pressable onPress={() => router.navigate('/journal')}>
                  <Text style={[styles.link, { color: theme.accent }]}>Voir le journal</Text>
                </Pressable>
              </View>
              <DreamCard
                dream={latest}
                showLine={false}
                onPress={() => router.push({ pathname: '/dream/[id]', params: { id: latest.id } })}
              />
            </View>
          </>
        ) : (
          // Premier lancement : aucun rêve encore
          <View style={[styles.empty, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Ton journal est vide pour l’instant.</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Ton premier rêve apparaîtra ici.</Text>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 26, gap: 28 },
  header: { gap: 2 },
  date: { fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  title: { fontSize: 30, lineHeight: 38, fontWeight: '600' },
  hero: { padding: 20, borderRadius: 24, gap: 14 },
  moon: { fontSize: 28, lineHeight: 32 },
  heroTitle: { fontSize: 26, lineHeight: 32, fontWeight: '500' },
  heroText: { fontSize: 14, lineHeight: 20, marginTop: -8 },
  heroButton: { height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  heroButtonText: { fontSize: 16, fontWeight: '700' },
  stats: { flexDirection: 'row', paddingVertical: 4 },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 28, lineHeight: 34, fontWeight: '600' },
  statLabel: { fontSize: 13 },
  separator: { width: 1 },
  latestHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  latestLabel: { fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  link: { fontSize: 14, fontWeight: '600' },
  empty: { padding: 20, borderRadius: 18, borderWidth: 1, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  emptyText: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
