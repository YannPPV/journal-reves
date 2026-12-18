// src/app/_layout.tsx
// Layout racine : ouvre la base SQLite puis affiche la pile de navigation.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { DATABASE_NAME, migrateDatabase } from '@/data/database';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  // Thème de navigation (en-tête, fonds, bordures) repris sur la palette de l'app.
  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.accent,
      background: palette.background,
      card: palette.background,
      text: palette.text,
      border: palette.border,
    },
  };

  return (
    // SQLiteProvider ouvre la base et exécute les migrations avant d'afficher l'app.
    // Chaque écran récupère ensuite la base avec useSQLiteContext().
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={navTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* En-tête (flèche + titre) dessiné par l'écran lui-même : voir BackHeader */}
          <Stack.Screen name="dream/[id]" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}