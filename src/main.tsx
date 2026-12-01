import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@fontsource-variable/outfit';
import './index.css';
import { initBackButton } from './ui/backButton';
import { initSystemBars } from './ui/systemBars';

initBackButton();
initSystemBars();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
