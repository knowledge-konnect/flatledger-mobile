import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { api } from '@/api/client';

const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// Gets the same Excel file as the website and opens the phone's share list
export async function shareExcel(path: string, name: string) {
  const bytes = await api<Uint8Array>(path, { file: true });
  const file = new File(Paths.cache, `${name.replace(/[^\p{L}\p{M}\p{N} -]/gu, '').trim()}.xlsx`);
  await file.write(bytes);
  await Sharing.shareAsync(file.uri, { mimeType: type });
}
