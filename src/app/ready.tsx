import { router } from 'expo-router';
import { View } from 'react-native';
import { getHome } from '@/api/home';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { PictureScreen } from '@/components/PictureScreen';
import { SocietyBuilding } from '@/components/SocietyBuilding';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.ready;

// Shown once, right after setup
export default function Ready() {
  const { data: home, failed, load } = useLoad(getHome);
  if (!home || failed) return <Loading failed={failed} retry={load} />;
  const addPhones = () => {
    router.replace('/home');
    router.push(`/flat/edit?id=${home.withoutPhone[0]}&fill=yes`);
  };
  return (
    <PictureScreen
      back={false}
      picture={<SocietyBuilding name={home.society} placeholder={home.society} />}
      footer={
        <>
          <Button title={words.addPhones} onPress={addPhones} />
          <Button title={words.later} kind="link" onPress={() => router.replace('/home')} />
        </>
      }
    >
      <View style={{ gap: space.s }}>
        <Text size="title" accessibilityRole="header">
          {words.title(home.society)}
        </Text>
        <Text color={colors.muted}>{words.body(home.paid.length)}</Text>
      </View>
    </PictureScreen>
  );
}
