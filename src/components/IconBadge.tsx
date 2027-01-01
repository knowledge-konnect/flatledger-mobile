import { View } from 'react-native';
import type { Icon } from '@/icons';
import { colors, radius } from '@/theme';

// An icon on a light green square, the same in every list
export function IconBadge({ icon: Icon }: { icon: Icon }) {
  return (
    <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.m, backgroundColor: colors.mint }}>
      <Icon size={24} color={colors.green} />
    </View>
  );
}
