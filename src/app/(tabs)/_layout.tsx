// src/app/(tabs)/_layout.tsx
// Barre d'onglets native : Material 3 sur Android, barre système sur iOS.
// Chaque <NativeTabs.Trigger name="..."> correspond à un fichier du dossier (tabs).
// Les couleurs viennent du thème (maquette) : fond de l'écran, onglet actif à l'accent,
// onglets inactifs en gris-bleu, fine bordure au-dessus.

import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/hooks/use-theme';

export default function TabsLayout() {
  const theme = useTheme();

  return (
    <NativeTabs
      backgroundColor={theme.background}
      tintColor={theme.accent}
      iconColor={{ default: theme.textSecondary, selected: theme.accent }}
      labelStyle={{
        default: { color: theme.textSecondary, fontSize: 11 },
        selected: { color: theme.accent, fontSize: 11, fontWeight: '600' },
      }}
      indicatorColor="transparent" // pas de pastille derrière l'onglet actif (Android), comme sur la maquette
      shadowColor={theme.border}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house" md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="new">
        <NativeTabs.Trigger.Label>Nouveau rêve</NativeTabs.Trigger.Label>
        {/* sf = SF Symbols (iOS), md = Material Symbols (Android) */}
        <NativeTabs.Trigger.Icon sf="square.and.pencil" md="edit_note" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="journal">
        <NativeTabs.Trigger.Label>Journal</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book" md="auto_stories" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
