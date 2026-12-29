import { EyeIcon, EyeSlashIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, fonts, radius, space } from '@/theme';

type Props = TextInputProps & { label: string; error?: string; password?: boolean };

export function Field({ label, error, password = false, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(password);
  const borderColor = error ? colors.red : focused ? colors.green : colors.fieldBorder;
  return (
    <View style={{ gap: space.s }}>
      <Text size="strong">{label}</Text>
      <View style={[styles.box, { borderColor }]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.fieldBorder}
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
      {error && (
        <Text size="small" color={colors.red} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 56, flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: radius.m, backgroundColor: colors.card },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 16, color: colors.text },
});
