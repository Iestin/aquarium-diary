import React, { useState, useEffect } from 'react';

const OfflineStatusIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 10,
        left: 10,
        padding: '10px 20px',
        backgroundColor: isOnline ? '#4caf50' : '#f44336',
        color: '#fff',
        borderRadius: '4px',
        zIndex: 9999,
      }}
    >
      {isOnline ? 'You are online' : 'You are offline'}
    </div>
  );
};

export default OfflineStatusIndicator;