// src/components/BackHeader.tsx
// En-tête des écrans empilés (ex. « Modifier le rêve »), au style de la maquette :
// flèche de retour à l'accent + titre de 19 px, alignés à gauche, sur le fond de l'écran.
// Remplace l'en-tête natif de la navigation, dont le rendu diffère selon la plateforme.

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function BackHeader({ title }: { title: string }) {
  const theme = useTheme();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour"
        hitSlop={12}
        onPress={() => router.back()}
        style={styles.back}>
        {/* Chevron dessiné avec deux bordures d'un carré tourné à 45° : pas de bibliothèque d'icônes */}
        <View style={[styles.chevron, { borderColor: theme.accent }]} />
      </Pressable>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 10, // 16 de marge d'écran - 6 comme dans la maquette (la flèche déborde un peu)
    paddingRight: 16,
    marginTop: 14,
  },
  back: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  chevron: {
    width: 12,
    height: 12,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }, { translateX: 2 }],
  },
  title: { fontSize: 19, fontWeight: '600' },
});
