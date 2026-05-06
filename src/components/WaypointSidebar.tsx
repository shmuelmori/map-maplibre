import { Link } from 'react-router-dom';
import { MapPin, Pencil } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store';
import { setViewerActiveIndex } from '../store/slices/routeSlice';

export function WaypointSidebar() {
  const dispatch = useAppDispatch();
  const { points, viewerActiveIndex } = useAppSelector((s) => s.route);

  if (points.length === 0) {
    return (
      <aside className="w-64 shrink-0 bg-white border-r flex flex-col items-center justify-center gap-3 text-gray-400 text-sm p-6">
        <MapPin size={28} strokeWidth={1.5} />
        <p className="text-center">No waypoints yet. Draw a route in the editor first.</p>
        <Link
          to="/"
          className="mt-2 flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors"
        >
          <Pencil size={14} />
          Open editor
        </Link>
      </aside>
    );
  }

  return (
    <aside className="w-64 shrink-0 bg-white border-r flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Waypoints · {points.length}
        </p>
      </div>

      <ul className="flex-1 overflow-y-auto">
        {points.map((pt, i) => {
          const isActive = i === viewerActiveIndex;
          return (
            <li key={pt.id}>
              <button
                onClick={() => dispatch(setViewerActiveIndex(i))}
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2 transition-colors border-b border-gray-50 ${
                  isActive
                    ? 'bg-blue-50 border-l-4 border-l-blue-500'
                    : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isActive ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-blue-700' : 'text-gray-800'}`}>
                      Waypoint {i + 1}
                    </p>
                    <p className="text-xs text-gray-400 tabular-nums truncate">
                      {pt.coordinate[1].toFixed(4)}, {pt.coordinate[0].toFixed(4)}
                    </p>
                  </div>
                </div>

                <Link
                  to="/"
                  onClick={(e) => e.stopPropagation()}
                  title="Edit route"
                  className="shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <Pencil size={14} />
                </Link>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
