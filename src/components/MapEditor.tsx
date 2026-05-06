import { useRef } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapEditor } from '../hooks/useMapEditor';
import { useAppDispatch, useAppSelector } from '../store';
import { clearRoute, setEditMode } from '../store/slices/routeSlice';

/**
 * MapEditor renders the editing map and its overlay controls.
 *
 * It delegates all MapLibre logic to useMapEditor — the component itself
 * only knows about the ref it passes to the hook and the Redux state it
 * needs to drive the UI labels.
 */
export function MapEditor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { editMode } = useMapEditor(containerRef);
  const dispatch = useAppDispatch();
  const pointCount = useAppSelector((s) => s.route.points.length);

  return (
    <div className="relative w-full h-full">
      {/* MapLibre mounts into this div */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Status overlay — top-left */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur rounded-xl px-4 py-3 shadow-lg text-sm space-y-1 pointer-events-none">
        <p className="font-semibold text-gray-800">
          {editMode ? '✏️ Edit mode' : '📍 Draw mode'}
        </p>
        <p className="text-gray-500">
          {pointCount} waypoint{pointCount !== 1 ? 's' : ''}
        </p>
        <p className="text-xs text-gray-400">
          {editMode
            ? 'Drag the amber dots to reshape the route'
            : pointCount < 2
            ? 'Click anywhere to add waypoints'
            : 'Double-click the line or press "Edit route"'}
        </p>
      </div>

      {/* Action buttons — top-right */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        {!editMode && pointCount >= 2 && (
          <button
            onClick={() => dispatch(setEditMode(true))}
            className="bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium px-4 py-2 rounded-xl shadow-lg transition-colors"
          >
            ✏️ Edit route
          </button>
        )}
        {editMode && (
          <button
            onClick={() => dispatch(setEditMode(false))}
            className="bg-gray-600 hover:bg-gray-700 text-white text-sm font-medium px-4 py-2 rounded-xl shadow-lg transition-colors"
          >
            ✓ Done editing
          </button>
        )}
        {pointCount > 0 && (
          <button
            onClick={() => dispatch(clearRoute())}
            className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-xl shadow-lg transition-colors"
          >
            Clear route
          </button>
        )}
      </div>
    </div>
  );
}
