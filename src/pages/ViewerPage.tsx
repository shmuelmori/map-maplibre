import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { MapViewer } from '../components/MapViewer';
import { WaypointSidebar } from '../components/WaypointSidebar';

export function ViewerPage() {
  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b shadow-sm shrink-0">
        <h1 className="text-lg font-bold text-gray-800">Route Viewer</h1>
        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors"
        >
          <Pencil size={16} />
          Edit route
        </Link>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <WaypointSidebar />
        <div className="flex-1 overflow-hidden">
          <MapViewer />
        </div>
      </main>
    </div>
  );
}
