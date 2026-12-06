import { createRoot } from 'react-dom/client';
import App from './components/App';
import ErrorBoundary from './components/ErrorBoundary';
import './styles.css';
import './ios.css'; // iOS edition look, layered over the shared styles

createRoot(document.getElementById('root')).render(
  <ErrorBoundary><App/></ErrorBoundary>
);

/* Offline support once installed. Skipped in dev so Vite's hot reload isn't cached. */
if('serviceWorker' in navigator&&import.meta.env.PROD){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
