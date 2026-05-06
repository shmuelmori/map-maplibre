import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import type { Map as MaplibreMap } from 'maplibre-gl';
import { useAppSelector } from '../store';
import { useMapConfig } from '../context/MapContext';
import { setupMapLayers, updateRouteData } from '../utils/mapSetup';

/**
 * useMapBase — shared foundation for both the editor and the viewer.
 *
 * Handles the parts that are identical in both hooks:
 *  - Creating and destroying the MapLibre Map instance
 *  - Setting up layers on load
 *  - Keeping the route line + waypoint circles in sync with Redux
 *
 * Returns mapRef so the calling hook can attach its own interactions.
 */
export function useMapBase(containerRef: React.RefObject<HTMLDivElement | null>) {
  const points = useAppSelector((s) => s.route.points);
  const { styleUrl, initialCenter, initialZoom } = useMapConfig();

  const mapRef = useRef<MaplibreMap | null>(null);
  const pointsRef = useRef(points);
  useEffect(() => { pointsRef.current = points; }, [points]);

  // Map init — runs once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: initialCenter,
      zoom: initialZoom,
    });

    map.on('load', () => {
      setupMapLayers(map);
      const pts = pointsRef.current;
      if (pts.length > 0) {
        updateRouteData(map, pts.map((p) => p.coordinate));
      }
    });

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Route sync — runs whenever points change
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    updateRouteData(map, points.map((p) => p.coordinate));
  }, [points]);

  return { mapRef, pointsRef };
}
