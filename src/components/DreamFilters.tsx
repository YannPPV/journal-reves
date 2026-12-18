// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal.
// Fichier fourni partiellement : la recherche par mots-clés est fournie,
// les filtres par type, par tonalité et par tag sont à ajouter.

import { Column, Host, Picker, Row, Text, TextInput, useNativeState } from '@expo/ui';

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

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={theme.scheme}
      style={{ width: '100%', padding: 16 }}>
      <Column spacing={8} style={{ width: '100%' }}>
        {/* Chaque frappe met à jour les filtres : le Journal relance alors la recherche. */}
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />

        {/* Un Picker par filtre. Option « Tous » = valeur ALL = filtre retiré (undefined). */}
        <Row alignment="center" spacing={12}>
          <Text>Type</Text>
          <Picker
            selectedValue={value.type ?? ALL}
            onValueChange={(v) =>
              onChange({ ...value, type: v === ALL ? undefined : (v as DreamType) })
            }
            accessibilityLabel="Filtrer par type de rêve">
            <Picker.Item label="Tous" value={ALL} />
            {DREAM_TYPES.map((t) => (
              <Picker.Item key={t} label={DREAM_TYPE_LABELS[t]} value={t} />
            ))}
          </Picker>
        </Row>

        <Row alignment="center" spacing={12}>
          <Text>Tonalité</Text>
          <Picker
            selectedValue={value.tone ?? ALL}
            onValueChange={(v) =>
              onChange({ ...value, tone: v === ALL ? undefined : (v as Tone) })
            }
            accessibilityLabel="Filtrer par tonalité">
            <Picker.Item label="Toutes" value={ALL} />
            {TONES.map((t) => (
              <Picker.Item key={t} label={TONE_LABELS[t]} value={t} />
            ))}
          </Picker>
        </Row>

        <Row alignment="center" spacing={12}>
          <Text>Tag</Text>
          <Picker
            selectedValue={value.tagId ?? ALL}
            onValueChange={(v) => onChange({ ...value, tagId: v === ALL ? undefined : v })}
            accessibilityLabel="Filtrer par tag">
            <Picker.Item label="Tous" value={ALL} />
            {tags.map((tag) => (
              <Picker.Item key={tag.id} label={tag.label} value={tag.id} />
            ))}
          </Picker>
        </Row>
      </Column>
    </Host>
  );
}