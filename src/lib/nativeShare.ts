import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/** The Android webview has no `navigator.share` and ignores `download`: go through the system share sheet. */
export async function nativeShareFile(file: File) {
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result).split(',')[1]));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsDataURL(file);
  });
  const { uri } = await Filesystem.writeFile({ path: file.name, data, directory: Directory.Cache });
  // it rejects when the sheet is dismissed
  return Share.share({ files: [uri] }).then(
    () => true,
    () => false,
  );
}

export const nativeShareText = (text: string) => Share.share({ text }).catch(() => {});
