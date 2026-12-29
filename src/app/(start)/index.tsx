import { router } from 'expo-router';
import { BuildingsIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { loadDraft } from '@/setup/draft';
import { colors, radius, space } from '@/theme';

const pictures = [
  require('../../../assets/pictures/who-paid.png'),
  require('../../../assets/pictures/money-went.png'),
  require('../../../assets/pictures/send-receipt.png'),
];

export default function Welcome() {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);

  // Setup was started but not finished, so continue it
  useEffect(() => {
    loadDraft().then(
      (draft) => draft && openApp('/setup'),
      () => {},
    );
  }, []);

  return (
    <View style={styles.page}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.logo}>
          <BuildingsIcon size={22} color={colors.white} weight="fill" />
        </View>
        <Text size="heading">FlatLedger</Text>
      </SafeAreaView>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
        style={styles.fill}
        contentContainerStyle={styles.fullHeight}
      >
        {text.welcome.slides.map((slide, i) => (
          <View key={slide.title} style={[styles.fullHeight, { width }]}>
            <View style={styles.panel}>
              <View style={styles.fill}>
                <Image source={pictures[i]} resizeMode="contain" style={styles.picture} />
              </View>
            </View>
            <View style={styles.words}>
              <Text size="hero" accessibilityRole="header">
                {slide.title}
              </Text>
              <Text color={colors.muted}>{slide.body}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {pictures.map((_, i) => (
          <View key={i} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>
      <SafeAreaView edges={['bottom']} style={styles.buttons}>
        <Button title={text.welcome.create} onPress={() => router.push('/society')} />
        <Button title={text.logIn} kind="outline" onPress={() => router.push('/login')} />
        <Button title={text.welcome.sample} kind="link" onPress={() => openApp('/home')} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  fill: { flex: 1 },
  fullHeight: { height: '100%' },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.s, padding: space.l, backgroundColor: colors.mint },
  logo: { width: 34, height: 34, borderRadius: radius.s, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  panel: { flex: 1, paddingBottom: space.l, backgroundColor: colors.mint, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  picture: { position: 'absolute', width: '100%', height: '100%' },
  words: { padding: space.l, paddingBottom: space.s, gap: space.m },
  dots: { flexDirection: 'row', gap: space.s, padding: space.l, paddingTop: space.m },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.dot },
  dotOn: { width: 24, backgroundColor: colors.green },
  buttons: { paddingHorizontal: space.l, paddingBottom: space.s, gap: space.m },
});
