import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { installSound } from './sound';
import './styles.css';

installSound();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
