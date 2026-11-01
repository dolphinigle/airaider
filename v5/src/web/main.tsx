import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { newGame } from '../engine';

// GUI placeholder: the v5 screens (D-0320) come later.
function App() {
  const s = newGame({ seed: 1 });
  return <main style={{ fontFamily: 'sans-serif', padding: 16 }}><h1>airaider v5</h1><p>Scaffold · seed {s.seed}</p></main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
