import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/**
 * Hands a text file to the user. In a browser this is a normal download; the
 * Android WebView ignores downloads, so there the file is written to the app's
 * cache and opened in the share sheet (save to Drive, Files, email, ...).
 */
export async function saveTextFile(fileName: string, contents: string, mimeType: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: contents,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({ title: fileName, files: [uri] });
    return;
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([contents], { type: mimeType }));
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}
