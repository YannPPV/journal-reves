// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal.
// Fichier fourni partiellement : la recherche par mots-clés est fournie,
// les filtres par type, par tonalité et par tag sont à ajouter.

import { Column, Host, Picker, Row, Text, TextInput, useNativeState } from '@expo/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamType,
  type Tag,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

/** Valeur de l'option « Tous » : un Picker renvoie toujours une valeur, donc on la convertit
 *  en `undefined` (= filtre absent) avant de prévenir le Journal. */
const ALL = 'all';

type Props = {
  value: Filters;
  onChange: (filters: Filters) => void;
  tags: Tag[]; // tags utilisés par au moins un rêve (pour le futur Picker des tags)
};

export default function DreamFilters({ value, onChange, tags }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? '');

  // Apparence d'une puce de filtre (maquette) : fond carte, bordure fine, coins très arrondis.
  const chip = {
    width: '100%',
    height: 40,
    paddingHorizontal: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.backgroundElement,
  } as const;
  // Style du petit libellé (« Type », « Tonalité », « Tag ») devant chaque sélecteur.
  const label = { fontSize: 13, color: theme.textSecondary } as const;

  // Un Host par filtre : chacun prend exactement un tiers de la ligne (flex: 1), les trois ont donc
  // la même taille. Les marges de l'écran sont posées par la View React Native (le padding d'un Host
  // n'est pas fiable : il faisait déborder le premier filtre sur la gauche).
  const filter = (labelText: string, picker: ReactNode) => (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={theme.scheme}
      seedColor={theme.accent} // règle le thème natif des sélecteurs sur l'accent de l'app
      style={{ flex: 1 }}>
      <Column spacing={4} style={{ width: '100%' }}>
        <Text textStyle={label}>{labelText}</Text>
        <Row alignment="center" style={chip}>
          {picker}
        </Row>
      </Column>
    </Host>
  );

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 14 }}>
      <Host
        matchContents={{ vertical: true }}
        colorScheme={theme.scheme}
        seedColor={theme.accent}
        style={{ width: '100%' }}>
        {/* Chaque frappe met à jour les filtres : le Journal relance alors la recherche. */}
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{
            width: '100%',
            height: 44,
            paddingHorizontal: 16,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.backgroundElement,
          }}
        />
      </Host>

      {/* Trois filtres sur une ligne. Le libellé est AU-DESSUS du sélecteur (pas à côté) pour ne pas
          être écrasé. Option « Tous » = valeur ALL = filtre retiré (undefined). */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {filter(
          'Type',
          <Picker
            selectedValue={value.type ?? ALL}
            onValueChange={(v) => onChange({ ...value, type: v === ALL ? undefined : (v as DreamType) })}
            accessibilityLabel="Filtrer par type de rêve">
            <Picker.Item label="Tous" value={ALL} />
            {DREAM_TYPES.map((t) => (
              <Picker.Item key={t} label={DREAM_TYPE_LABELS[t]} value={t} />
            ))}
          </Picker>,
        )}
        {filter(
          'Tonalité',
          <Picker
            selectedValue={value.tone ?? ALL}
            onValueChange={(v) => onChange({ ...value, tone: v === ALL ? undefined : (v as Tone) })}
            accessibilityLabel="Filtrer par tonalité">
            <Picker.Item label="Toutes" value={ALL} />
            {TONES.map((t) => (
              <Picker.Item key={t} label={TONE_LABELS[t]} value={t} />
            ))}
          </Picker>,
        )}
        {filter(
          'Tag',
          <Picker
            selectedValue={value.tagId ?? ALL}
            onValueChange={(v) => onChange({ ...value, tagId: v === ALL ? undefined : v })}
            accessibilityLabel="Filtrer par tag">
            <Picker.Item label="Tous" value={ALL} />
            {tags.map((tag) => (
              <Picker.Item key={tag.id} label={tag.label} value={tag.id} />
            ))}
          </Picker>,
        )}
      </View>
    </View>
  );
}
