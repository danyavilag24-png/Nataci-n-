import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { GooeyFilterDefs } from './components/AnimatedButtons';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <>
    <GooeyFilterDefs />
    <App />
  </>
);
