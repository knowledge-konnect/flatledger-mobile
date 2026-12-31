import { type ComponentRef, type Ref, type RefObject, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { maxGrow, Text } from '@/components/Text';
import { text } from '@/en';
import { EyeIcon, EyeSlashIcon } from '@/icons';
import { colors, fonts, radius, space } from '@/theme';

export type FieldRef = ComponentRef<typeof TextInput>;

type Props = TextInputProps & { label: string; error?: string; hint?: string; password?: boolean; ref?: Ref<FieldRef>; next?: RefObject<FieldRef | null> };

// next is the field that the Next key on the keyboard opens
export function Field({ label, error, hint, password = false, next, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(password);
  const borderColor = error ? colors.red : focused ? colors.green : colors.fieldBorder;
  return (
    <View style={{ gap: space.s }}>
      <Text size="strong">{label}</Text>
      <View style={[styles.box, { borderColor }]}>
        <TextInput
          accessibilityLabel={label}
          maxFontSizeMultiplier={maxGrow}
          placeholderTextColor={colors.fieldBorder}
          {...(next && { returnKeyType: 'next' as const, submitBehavior: 'submit' as const, onSubmitEditing: () => next.current?.focus() })}
          {...props}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {password && (
          <IconButton
            icon={hidden ? EyeIcon : EyeSlashIcon}
            label={hidden ? text.showPassword : text.hidePassword}
            color={colors.green}
            onPress={() => setHidden(!hidden)}
          />
        )}
      </View>
      {(error ?? hint) && (
        <Text size="small" color={error ? colors.red : colors.muted} accessibilityLiveRegion="polite">
          {error ?? hint}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 56, flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: radius.m, backgroundColor: colors.card },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 16, color: colors.text },
});
