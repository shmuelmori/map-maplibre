import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { EditorPage } from './pages/EditorPage';
import { ViewerPage } from './pages/ViewerPage';

/**
 * App defines the two routes.
 *
 * When the user navigates between them, the old page unmounts and a new map
 * instance is created. Both maps read from the same Redux store, so the route
 * drawn in the editor appears immediately in the viewer.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/viewer" element={<ViewerPage />} />
      </Routes>
    </BrowserRouter>
  );
}
