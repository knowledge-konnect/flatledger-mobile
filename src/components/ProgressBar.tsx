import { View } from 'react-native';
import { colors } from '@/theme';

export function ProgressBar({ part, total, track = colors.border, color = colors.progress }: { part: number; total: number; track?: string; color?: string }) {
  const percent = total ? Math.min(100, (part / total) * 100) : 0;
  return (
    <View style={{ height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: track }}>
      <View style={{ width: `${percent}%`, height: 12, borderRadius: 6, backgroundColor: color }} />
    </View>
  );
}
