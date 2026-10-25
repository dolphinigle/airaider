import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AbilityInfoProvider } from './ability-info';
import './styles.css';
import { installSound } from './sound';
import { CrashBoundary, installCrashLog } from './crash';

installSound();
installCrashLog();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashBoundary>
      <AbilityInfoProvider>
        <App />
      </AbilityInfoProvider>
    </CrashBoundary>
  </StrictMode>,
);
