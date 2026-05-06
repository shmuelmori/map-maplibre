import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import { MapProvider } from './context/MapContext';
import App from './App';
import './index.css';
import 'maplibre-gl/dist/maplibre-gl.css';

/**
 * Provider tree:
 *
 *   <Provider store>     ← Redux: makes the route state available everywhere
 *     <MapProvider>      ← Context: injects shared map config (style, center, zoom)
 *       <App />          ← Router + pages
 *     </MapProvider>
 *   </Provider>
 *
 * The order matters: MapProvider reads nothing from Redux, so it can sit
 * inside or outside the Redux Provider. Putting it inside is fine and keeps
 * the tree readable.
 */
createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <MapProvider>
      <App />
    </MapProvider>
  </Provider>
);
