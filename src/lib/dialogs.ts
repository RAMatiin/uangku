import { Alert, Platform } from 'react-native';

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

/**
 * Confirmation dialog that also works on web, where `Alert.alert` is a no-op.
 * Web falls back to the browser's native `confirm` dialog.
 */
export function confirmAction({
  title,
  message,
  confirmLabel = 'Lanjutkan',
  cancelLabel = 'Batal',
  destructive = false,
  onConfirm,
}: ConfirmOptions) {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    const confirmed = typeof window === 'undefined' ? true : window.confirm(text);
    if (confirmed) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    {
      text: confirmLabel,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
}

/** Informational dialog with a single button, with a web fallback. */
export function showAlert(title: string, message?: string, buttonLabel = 'Mengerti') {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    if (typeof window !== 'undefined') window.alert(text);
    return;
  }

  Alert.alert(title, message, [{ text: buttonLabel }]);
}
