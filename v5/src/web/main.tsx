import './tokens.css'; // first: every other sheet reads its tokens
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { installSound } from './sound';
import { openSaveStore } from './store';
import './styles.css';

installSound();
// D-1103 point 1515: the saves are read from IndexedDB before the first screen (the start screen's Continue reads them synchronously)
void openSaveStore().then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>));
