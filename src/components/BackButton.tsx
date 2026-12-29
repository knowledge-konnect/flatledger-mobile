import { router } from 'expo-router';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { IconButton } from '@/components/IconButton';
import { text } from '@/en';

export function BackButton() {
  return <IconButton icon={ArrowLeftIcon} label={text.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
