// src/components/ConfirmModal.tsx
// Boîte de dialogue de confirmation, affichée par-dessus l'écran (composant Modal de React Native).
// Remplace Alert.alert, qui ne fait rien sur le web. Générique : titre, message et libellés en props,
// donc réutilisable pour d'autres confirmations que la suppression d'un rêve.

import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  /** true = la boîte est affichée ; c'est l'écran parent qui possède cet état. */
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  /** Désactive les boutons pendant l'opération (évite un double clic). */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirmer',
  busy = false,
  onConfirm,
  onCancel,
}: Props) {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent // le fond reste visible : on dessine nous-mêmes le voile sombre
      animationType="fade"
      onRequestClose={onCancel} // bouton retour d'Android = Annuler
    >
      {/* Voile sombre ; un clic dessus annule, comme dans une vraie boîte de dialogue */}
      <Pressable style={styles.backdrop} onPress={onCancel}>
        {/* Carte centrée. Ce Pressable intercepte le clic pour qu'il n'atteigne pas le voile. */}
        <Pressable
          style={[
            styles.card,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}
          onPress={() => {}}>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.message, { color: theme.text }]}>{message}</Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onCancel}
              style={[styles.button, { backgroundColor: theme.chipBackground }]}>
              <Text style={[styles.buttonText, { color: theme.chipText }]}>Annuler</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onConfirm}
              style={[styles.button, { backgroundColor: theme.error, opacity: busy ? 0.6 : 1 }]}>
              <Text style={[styles.buttonText, { color: theme.onError, fontWeight: '700' }]}>
                {busy ? 'Suppression…' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  card: { borderRadius: 24, borderWidth: 1, padding: 22, gap: 12 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '600' },
  message: { fontSize: 15, lineHeight: 22 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
  button: { height: 44, borderRadius: 22, paddingHorizontal: 20, justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: '600' },
});
