import { useEffect, useRef } from 'react';
import type { MapMouseEvent, MapLayerMouseEvent } from 'maplibre-gl';
import { useAppDispatch, useAppSelector } from '../store';
import { addPoint, insertPointAt, setEditMode } from '../store/slices/routeSlice';
import {
  updateRouteData,
  updateMidpointData,
  computeMidpoints,
  previewDragInsertion,
  LAYER,
} from '../utils/mapSetup';
import { useMapBase } from './useMapBase';
import type { Coordinate } from '../types/map';

export function useMapEditor(containerRef: React.RefObject<HTMLDivElement | null>) {
  const dispatch = useAppDispatch();
  const { points, editMode } = useAppSelector((s) => s.route);
  const { mapRef } = useMapBase(containerRef);

  // Synchronous update during render (not in useEffect).
  //
  // The previous version used useEffect(() => { stateRef.current = ... })
  // which runs *after* the browser may have already processed the next
  // native event. If the user starts a second drag before that effect fires,
  // onMove reads stale coords and previews the wrong segment (bug 2).
  //
  // Writing to a ref during render is safe here: we never read it during
  // rendering itself, only inside MapLibre's native event handlers.
  const stateRef = useRef({ points, editMode });
  stateRef.current = { points, editMode };

  // ─── Interaction handlers (registered once) ────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let clickTimer: ReturnType<typeof setTimeout> | null = null;

    map.on('click', (e: MapMouseEvent) => {
      if (stateRef.current.editMode) return;
      const hit = map.queryRenderedFeatures(e.point, { layers: [LAYER.LINE, LAYER.POINTS] });
      if (hit.length > 0) return;
      if (clickTimer) clearTimeout(clickTimer);
      const coord: Coordinate = [e.lngLat.lng, e.lngLat.lat];
      clickTimer = setTimeout(() => dispatch(addPoint(coord)), 200);
    });

    map.on('dblclick', (e: MapMouseEvent) => {
      if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; }
      const hit = map.queryRenderedFeatures(e.point, { layers: [LAYER.LINE] });
      if (hit.length > 0) {
        e.preventDefault();
        dispatch(setEditMode(true));
      } else {
        dispatch(setEditMode(false));
      }
    });

    map.on('mousedown', LAYER.MIDPOINTS, (e: MapLayerMouseEvent) => {
      e.preventDefault();
      map.dragPan.disable();
      map.getCanvas().style.cursor = 'grabbing';

      const insertIndex =
        (e.features?.[0]?.properties?.insertIndex as number | undefined) ?? -1;
      if (insertIndex === -1) return;

      const onMove = (moveEvent: MapMouseEvent) => {
        // stateRef.current is always the latest render's state (synchronous update above)
        const coords = stateRef.current.points.map((p) => p.coordinate);
        previewDragInsertion(map, coords, insertIndex, [
          moveEvent.lngLat.lng,
          moveEvent.lngLat.lat,
        ]);
      };

      const onUp = (upEvent: MapMouseEvent) => {
        map.off('mousemove', onMove);
        map.off('mouseup', onUp);
        map.dragPan.enable();
        map.getCanvas().style.cursor = '';

        const dropCoord: Coordinate = [upEvent.lngLat.lng, upEvent.lngLat.lat];
        const currentCoords = stateRef.current.points.map((p) => p.coordinate);
        const newCoords = [
          ...currentCoords.slice(0, insertIndex),
          dropCoord,
          ...currentCoords.slice(insertIndex),
        ];

        // Update both sources immediately — do not wait for the Redux sync effect.
        // updateRouteData adds the new blue waypoint circle (bug 1 fix).
        // updateMidpointData shows the corrected midpoints for all new segments.
        updateRouteData(map, newCoords);
        updateMidpointData(map, computeMidpoints(newCoords));

        dispatch(insertPointAt({ coordinate: dropCoord, index: insertIndex }));
      };

      map.on('mousemove', onMove);
      map.on('mouseup', onUp);
    });

    map.on('mouseenter', LAYER.MIDPOINTS, () => { map.getCanvas().style.cursor = 'grab'; });
    map.on('mouseleave', LAYER.MIDPOINTS, () => { map.getCanvas().style.cursor = ''; });

    return () => { if (clickTimer) clearTimeout(clickTimer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Midpoints sync ────────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    const coords = points.map((p) => p.coordinate);
    if (editMode && coords.length >= 2) {
      updateMidpointData(map, computeMidpoints(coords));
    } else {
      updateMidpointData(map, []);
    }
  }, [editMode, points]);

  return { mapRef, editMode };
}
