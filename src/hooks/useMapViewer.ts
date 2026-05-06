import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { setViewerActiveIndex } from '../store/slices/routeSlice';
import { useMapBase } from './useMapBase';

export function useMapViewer(containerRef: React.RefObject<HTMLDivElement | null>) {
  const dispatch = useAppDispatch();
  const { points, viewerActiveIndex } = useAppSelector((s) => s.route);
  const { mapRef } = useMapBase(containerRef);

  // Fly to the active waypoint whenever the index changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || points.length === 0) return;
    const pt = points[viewerActiveIndex];
    if (!pt) return;
    map.flyTo({ center: pt.coordinate, zoom: 14, duration: 800 });
  }, [viewerActiveIndex, points]);

  const goTo = (index: number) => dispatch(setViewerActiveIndex(index));

  return {
    mapRef,
    viewerActiveIndex,
    totalPoints: points.length,
    canGoPrev: viewerActiveIndex > 0,
    canGoNext: viewerActiveIndex < points.length - 1,
    goToPrev: () => goTo(viewerActiveIndex - 1),
    goToNext: () => goTo(viewerActiveIndex + 1),
    goToIndex: goTo,
  };
}
