/** False when the share sheet was dismissed. */
export async function shareFile(file: File) {
  // written out, not imported: only then does the web build drop the import
  if (import.meta.env.MODE === 'native') return (await import('./nativeShare')).nativeShareFile(file);
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}

/** True when the text went to the clipboard instead of a share sheet. */
export async function shareText(text: string) {
  // written out, not imported: only then does the web build drop the import
  if (import.meta.env.MODE === 'native') {
    await (await import('./nativeShare')).nativeShareText(text);
    return false;
  }
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return false;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false;
    }
  }
  await navigator.clipboard.writeText(text);
  return true;
}

/** wa.me wants country code and digits only; without a number WhatsApp asks who to send to. */
export const waLink = (phone: string | undefined, text: string) => {
  const digits = (phone ?? '').replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '20');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};
