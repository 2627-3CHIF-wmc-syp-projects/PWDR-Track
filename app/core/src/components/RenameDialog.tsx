import { useState } from 'react';
import { Modal, Pressable, TextInput, View } from 'react-native';
import { FONT_FAMILY, darkColors, fontWeights, useColors } from '../theme';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

type Props = {
  visible: boolean;
  /** Current title; empty if the recording has none. */
  initialTitle: string;
  /** Shown as the placeholder: what the recording is called without a title. */
  placeholder: string;
  maxLength: number;
  onCancel: () => void;
  onSave: (title: string) => void;
};

/**
 * A small dialog with one text field. `Alert.prompt` exists on iOS only, so this works on both
 * platforms. Clearing the field and saving removes the title.
 */
export function RenameDialog({ visible, initialTitle, placeholder, maxLength, onCancel, onSave }: Props) {
  const c = useColors();
  const [title, setTitle] = useState(initialTitle);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      onShow={() => setTitle(initialTitle)}
    >
      <View style={{ flex: 1, paddingTop: 96, paddingHorizontal: 24 }}>
        {/* Scrim: the darkest palette color, dimmed. Tapping it cancels. */}
        <Pressable
          accessibilityLabel="Cancel"
          onPress={onCancel}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: darkColors.background, opacity: 0.6 }}
        />
        <View style={{ backgroundColor: c.background, borderRadius: 16, padding: 20, gap: 16 }}>
          <ThemedText weight="medium" style={{ fontSize: 20 }}>
            Rename recording
          </ThemedText>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={placeholder}
            placeholderTextColor={c.outline}
            maxLength={maxLength}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => onSave(title)}
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: fontWeights.light,
              fontSize: 17,
              color: c.text,
              backgroundColor: c.surface,
              borderColor: c.hairline,
              borderWidth: 1,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 12,
            }}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
            <Button title="Cancel" variant="secondary" onPress={onCancel} />
            <Button title="Save" onPress={() => onSave(title)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
