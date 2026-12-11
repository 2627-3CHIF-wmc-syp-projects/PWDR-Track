import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { darkColors, useColors } from '../theme';
import { Button, type ButtonVariant } from './Button';
import { ThemedText } from './ThemedText';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmTitle: string;
  /** `danger` for destructive actions such as delete. */
  confirmVariant?: ButtonVariant;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * A confirmation in the style of the app's bottom sheet: grabber, title, short text, one
 * primary action and Cancel. Replaces the native alert so it matches the theme.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmTitle,
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        {/* Scrim: the darkest palette color, dimmed. Tapping it cancels. */}
        <Pressable
          accessibilityLabel="Cancel"
          onPress={onCancel}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: darkColors.background, opacity: 0.6 }}
        />
        <View
          accessibilityViewIsModal
          style={{
            backgroundColor: c.background,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: insets.bottom + 16,
            gap: 10,
          }}
        >
          <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: c.hairline }} />
          <ThemedText accessibilityRole="header" style={{ fontSize: 22, marginTop: 10 }}>
            {title}
          </ThemedText>
          <ThemedText muted style={{ fontSize: 15, lineHeight: 21 }}>
            {message}
          </ThemedText>
          <View style={{ gap: 4, marginTop: 14 }}>
            <Button title={confirmTitle} variant={confirmVariant} onPress={onConfirm} />
            <Button title="Cancel" variant="ghost" onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
