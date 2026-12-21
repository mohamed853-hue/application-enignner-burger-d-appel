import JSZip from 'jszip';
import { allMauiProjectFiles } from '../data/mauiProjectFiles';

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsvFile(csvContent: string, filenamePrefix = 'EngineerBurger_Backup'): void {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerFileDownload(blob, `${filenamePrefix}_${stamp}.csv`);
}

export async function downloadMauiProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('EngineerBurgerSms');
  if (!root) return;

  for (const file of allMauiProjectFiles) {
    root.file(file.path, file.content);
  }

  // Embed main Engineer Burger mascot logo (splash, header, PDF, clock widget)
  try {
    const mascotResp = await fetch('/assets/aistudio/image_7a7d1aca.png');
    if (mascotResp.ok) {
      root.file('Resources/Images/logo_engineer_burger.png', await mascotResp.blob());
    }
  } catch {
    // Archive still succeeds even if logo fetch fails
  }

  // Embed custom Burger-Phone icon (app launcher, Default Dialer dialog, call buttons)
  try {
    const iconResp = await fetch('/assets/aistudio/image_22459825.png');
    if (iconResp.ok) {
      const iconBlob = await iconResp.blob();
      root.file('Resources/AppIcon/appicon.png', iconBlob);
      root.file('Resources/Images/ic_burger_phone.png', iconBlob);
    }
  } catch {
    // Archive still succeeds even if icon fetch fails
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerFileDownload(blob, 'EngineerBurgerSms_NET_MAUI.zip');
}
