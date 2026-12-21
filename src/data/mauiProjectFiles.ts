import { mauiCoreFiles, type MauiFileEntry } from './mauiCoreFiles';
import { mauiViewsAndAndroidFiles } from './mauiViewsAndAndroid';

export type { MauiFileEntry };

export const allMauiProjectFiles: MauiFileEntry[] = [
  ...mauiCoreFiles,
  ...mauiViewsAndAndroidFiles,
];
