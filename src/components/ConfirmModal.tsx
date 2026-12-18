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
          style={[styles.card, { backgroundColor: theme.backgroundElement }]}
          onPress={() => {}}>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Text style={{ color: theme.textSecondary }}>{message}</Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onCancel}
              style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
              <Text style={{ color: theme.text }}>Annuler</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onConfirm}
              style={[styles.button, { backgroundColor: theme.error, opacity: busy ? 0.6 : 1 }]}>
              <Text style={styles.confirmText}>{busy ? 'Suppression…' : confirmLabel}</Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  card: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 18, fontWeight: 'bold' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
  button: { borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16 },
  confirmText: { color: '#ffffff', fontWeight: 'bold' },
});
