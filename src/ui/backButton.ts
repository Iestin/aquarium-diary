import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

// Android's hardware/gesture Back should close an open sheet before leaving the page.
// Open overlays register a handler; the most recent one wins.
const handlers: (() => void)[] = [];

export function pushBackHandler(handler: () => void): () => void {
  handlers.push(handler);
  return () => {
    const index = handlers.lastIndexOf(handler);
    if (index !== -1) handlers.splice(index, 1);
  };
}

export function initBackButton(): void {
  if (!Capacitor.isNativePlatform()) return;
  // Capacitor's `canGoBack` doesn't see in-app hash navigation, so decide from the route instead.
  App.addListener('backButton', () => {
    const handler = handlers.at(-1);
    const onHome = ['', '#', '#/'].includes(window.location.hash);
    // React Router keeps its position in the history stack as `idx`.
    const hasInAppHistory = (window.history.state?.idx ?? 0) > 0;
    if (handler) handler();
    else if (onHome) App.exitApp();
    else if (hasInAppHistory) window.history.back();
    else window.location.replace('#/'); // opened directly on an inner page: go to the tank list
  });
}
