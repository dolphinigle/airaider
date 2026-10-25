import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AbilityInfoProvider } from './ability-info';
import './styles.css';
import { installSound } from './sound';

installSound();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AbilityInfoProvider>
      <App />
    </AbilityInfoProvider>
  </StrictMode>,
);
