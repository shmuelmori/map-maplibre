import { Link } from 'react-router-dom';
import { Map } from 'lucide-react';
import { MapEditor } from '../components/MapEditor';

export function EditorPage() {
  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b shadow-sm shrink-0">
        <h1 className="text-lg font-bold text-gray-800">Route Editor</h1>
        <Link
          to="/viewer"
          className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors"
        >
          <Map size={16} />
          View route
        </Link>
      </header>

      <main className="flex-1 overflow-hidden">
        <MapEditor />
      </main>
    </div>
  );
}
