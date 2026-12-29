import type { Icon } from 'phosphor-react-native';
import { Pressable } from 'react-native';
import { colors } from '@/theme';

type Props = { icon: Icon; label: string; onPress: () => void; color?: string; disabled?: boolean };

export function IconButton({ icon: Icon, label, onPress, color = colors.text, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress()}
      style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : pressed ? 0.6 : 1 })}
    >
      <Icon size={24} color={color} />
    </Pressable>
  );
}
