import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';

/**
 * The header's water gradient sits behind Android's status bar in both light and dark mode,
 * so the status bar always needs light icons. The navigation bar keeps following the theme.
 */
export function initSystemBars(): void {
  if (!Capacitor.isNativePlatform()) return;
  SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar }).catch(() => {
    // Purely cosmetic; ignore if the platform can't do it.
  });
}
