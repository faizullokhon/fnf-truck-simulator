import { createRoot } from 'react-dom/client';
import { setConsoleFunction } from 'three';
import './index.css';
import App from './App';

// React Three Fiber still uses THREE.Clock inside, which newer three.js marks as old. Nothing is broken, so that one notice is left out. Everything else is still reported.
setConsoleFunction((type, message, ...rest) => { if (!String(message).startsWith('THREE.Clock: This module has been deprecated')) console[type](message, ...rest); });

createRoot(document.getElementById('root')!).render(<App />);
