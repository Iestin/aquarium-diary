import { useEffect, useState } from 'react';
import '../styles/globals.css';
import { saveTankData, syncPendingWrites } from '../lib/offline';

function MyApp({ Component, pageProps }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnlineStatusChange = () => {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) {
        syncPendingWrites();
      }
    };

    window.addEventListener('online', handleOnlineStatusChange);
    window.addEventListener('offline', handleOnlineStatusChange);

    return () => {
      window.removeEventListener('online', handleOnlineStatusChange);
      window.removeEventListener('offline', handleOnlineStatusChange);
    };
  }, []);

  return (
    <div>
      {isOnline ? 'Online' : 'Offline'}
      <Component {...pageProps} saveTankData={saveTankData} />
    </div>
  );
}

export default MyApp;