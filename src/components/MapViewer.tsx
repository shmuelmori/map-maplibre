import { useRef } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapViewer } from '../hooks/useMapViewer';
import { NavigationControls } from './NavigationControls';

/**
 * MapViewer renders a read-only map with navigation controls.
 *
 * This map instance is completely independent from MapEditor — it has its own
 * MapLibre Map object, its own viewport, and no editing interactions.
 * What it shares with the editor is the Redux store: both read the same
 * `route.points` array, so any route drawn in the editor appears here too.
 */
export function MapViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { viewerActiveIndex, totalPoints, canGoPrev, canGoNext, goToPrev, goToNext } =
    useMapViewer(containerRef);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Navigation bar — centered at the bottom */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <NavigationControls
          currentIndex={viewerActiveIndex}
          total={totalPoints}
          canGoPrev={canGoPrev}
          canGoNext={canGoNext}
          onPrev={goToPrev}
          onNext={goToNext}
        />
      </div>
    </div>
  );
}
