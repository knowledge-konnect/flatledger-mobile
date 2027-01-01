import { router } from 'expo-router';
import { IconButton } from '@/components/IconButton';
import { text } from '@/en';
import { ArrowLeftIcon } from '@/icons';

export function BackButton({ color }: { color?: string }) {
  return <IconButton color={color} icon={ArrowLeftIcon} label={text.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
