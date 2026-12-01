import { useEffect, useState } from 'react';

const query = '(prefers-color-scheme: dark)';

/** Tracks the system dark-mode setting, for places CSS variables can't reach (SVG attributes). */
export function usePrefersDark(): boolean {
  const [dark, setDark] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return dark;
}
