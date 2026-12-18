// src/components/DreamForm.tsx
// Formulaire de saisie d'un rêve, construit avec les composants universels d'Expo UI
// (Jetpack Compose sur Android, SwiftUI sur iOS, HTML sur le web).
// Réutilisable : création (valeurs vides) et modification (valeurs initiales).

import {
  Button,
  Column,
  Host,
  Picker,
  Row,
  Slider,
  Text,
} from '@expo/ui';
import { type ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  View,
} from 'react-native';

import { DateField } from '@/components/DateField';
import { useTheme } from '@/hooks/use-theme';
import { splitList } from '@/lib/text';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamInput,
  type DreamType,
  emptyDreamInput,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  /** Appelé avec les données validées. Le formulaire attend la fin de l'enregistrement. */
  onSubmit: (input: DreamInput) => Promise<void>;
  /** Contenu ajouté sous le bouton, dans le même défilement (ex. « Supprimer ce rêve »). */
  footer?: ReactNode;
};

export default function DreamForm({
  initialValue = emptyDreamInput(),
  submitLabel = 'Enregistrer',
  onSubmit,
  footer,
}: Props) {
  const theme = useTheme();

  // Styles de la maquette : champs et lignes en « cartes » (fond carte, bordure fine, coins arrondis).
  const card = {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.backgroundElement,
  } as const;
  const inputStyle = {
    ...card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.text,
  } as const;
  const rowStyle = { ...card, height: 48, paddingHorizontal: 14 } as const;
  const labelStyle = { fontSize: 15, color: theme.text } as const;

  // Les champs texte sont des TextInput React Native (vraies vues RN : ils défilent et
  // réagissent au clavier normalement). Leur valeur est un useState classique.
  const [text, setText] = useState(initialValue.text);
  const [characters, setCharacters] = useState(initialValue.characters.join(', '));
  const [tags, setTags] = useState(initialValue.tags.join(', '));

  // Les autres champs : useState classique aussi.
  const [dreamDate, setDreamDate] = useState(initialValue.dreamDate);
  const [type, setType] = useState<DreamType>(initialValue.type);
  const [tone, setTone] = useState<Tone>(initialValue.tone);
  const [clarity, setClarity] = useState(initialValue.clarity);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    const empty = emptyDreamInput();
    setText(empty.text);
    setCharacters('');
    setTags('');
    setDreamDate(empty.dreamDate);
    setType(empty.type);
    setTone(empty.tone);
    setClarity(empty.clarity);
  };

  const handleSubmit = async () => {
    const input: DreamInput = {
      text: text.trim(),
      dreamDate,
      type,
      tone,
      clarity,
      characters: splitList(characters),
      tags: splitList(tags),
    };

    // Validation simple avant l'enregistrement
    if (!input.text) return setError('Décris ton rêve avant de l’enregistrer.');
    if (input.tags.length < 2) return setError('Ajoute au moins 2 tags, séparés par des virgules.');

    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
      if (!initialValue.text) reset(); // en création, on vide le formulaire
    } catch (e) {
      console.error(e);
      setError('L’enregistrement a échoué. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    // KeyboardAvoidingView : réduit la zone visible quand le clavier s'ouvre, pour que les
    // champs du bas (Personnages, Tags) restent visibles pendant la saisie.
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <View style={{ gap: 12 }}>
        <RNText style={{ fontSize: 16, fontWeight: 'bold', color: theme.text }}>Récit</RNText>
        <RNTextInput
          value={text}
          onChangeText={setText}
          placeholder="Je me trouvais dans…"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Récit du rêve"
          multiline
          textAlignVertical="top"
          style={[inputStyle, styles.recit]} // hauteur fixe : un long récit défile dans le champ
        />
      </View>

      {/* Le sélecteur de date gère son propre Host (voir DateField.tsx). */}
      <DateField value={dreamDate} onChange={setDreamDate} />

      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme}
        seedColor={theme.accent}
        style={{ width: '100%' }}>
        <Column spacing={16} style={{ width: '100%' }}>
          <Row alignment="center" spacing={12} style={rowStyle}>
            <Text textStyle={labelStyle}>Type</Text>
            <Picker selectedValue={type} onValueChange={setType} accessibilityLabel="Type de rêve">
              {DREAM_TYPES.map((value) => (
                <Picker.Item key={value} label={DREAM_TYPE_LABELS[value]} value={value} />
              ))}
            </Picker>
          </Row>

          <Row alignment="center" spacing={12} style={rowStyle}>
            <Text textStyle={labelStyle}>Tonalité</Text>
            <Picker selectedValue={tone} onValueChange={setTone} accessibilityLabel="Tonalité">
              {TONES.map((value) => (
                <Picker.Item key={value} label={TONE_LABELS[value]} value={value} />
              ))}
            </Picker>
          </Row>

          <Column spacing={4}>
            <Text textStyle={{ fontSize: 15, fontWeight: '600', color: theme.text }}>{`Clarté : ${clarity} / 5`}</Text>
            <Slider
              value={clarity}
              min={1}
              max={5}
              step={1}
              onValueChange={(value) => setClarity(Math.round(value))}
            />
          </Column>

        </Column>
      </Host>

      {/* Personnages et Tags : champs React Native, hors des Host natifs. */}
      <RNTextInput
        value={characters}
        onChangeText={setCharacters}
        placeholder="Personnages (séparés par des virgules)"
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel="Personnages"
        style={[inputStyle, styles.champ]}
      />
      <RNTextInput
        value={tags}
        onChangeText={setTags}
        placeholder="Tags : vol, océan, école… (au moins 2)"
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel="Tags"
        autoCapitalize="none"
        style={[inputStyle, styles.champ]}
      />

      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme}
        seedColor={theme.accent}
        style={{ width: '100%' }}>
        <Column spacing={16} style={{ width: '100%' }}>
          {error ? <Text textStyle={{ fontSize: 14, color: theme.error }}>{error}</Text> : null}

          <Button
            label={saving ? 'Enregistrement…' : submitLabel}
            onPress={handleSubmit}
            disabled={saving}
            style={{ width: '100%', height: 52, borderRadius: 26 }}
          />
        </Column>
      </Host>

      {footer}
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  recit: { height: 140 },
  champ: { minHeight: 48 },
  content: { padding: 16, gap: 16 },
});