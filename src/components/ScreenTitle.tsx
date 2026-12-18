// src/components/ScreenTitle.tsx
// Titre d'un écran d'onglet (« Journal », « Nouveau rêve »), au style de la maquette :
// grand, en haut à gauche, avec un espace en dessous.

import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function ScreenTitle({ children }: { children: string }) {
  const theme = useTheme();

  return (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.text }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 16 },
  title: { fontSize: 32, lineHeight: 40, fontWeight: '600' },
});
