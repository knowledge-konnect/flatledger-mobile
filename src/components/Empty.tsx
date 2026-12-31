import type { PropsWithChildren } from 'react';
import { Image, type ImageSourcePropType, View } from 'react-native';
import { Text } from '@/components/Text';
import { space } from '@/theme';

// A page with nothing on it yet: a picture, what it means, and what to do
export function Empty({ picture, title, children }: PropsWithChildren<{ picture: ImageSourcePropType; title: string }>) {
  return (
    <View style={{ gap: space.m, padding: space.l }}>
      <Image source={picture} resizeMode="contain" style={{ width: '100%', height: 170 }} />
      <Text size="heading" style={{ textAlign: 'center' }}>
        {title}
      </Text>
      {children}
    </View>
  );
}
