import { useEffect } from 'react';
import { initDatabase, closeDatabase } from '../lib/database';
import { setupDatabase } from '../lib/database-migration';

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    initDatabase()
      .then(() => setupDatabase())
      .catch(console.error);
    
    return () => {
      closeDatabase().catch(console.error);
    };
  }, []);

  return <Component {...pageProps} />;
}

export default MyApp;