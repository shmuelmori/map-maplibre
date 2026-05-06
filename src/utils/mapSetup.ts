import type { Map as MaplibreMap, GeoJSONSource } from 'maplibre-gl';
import type { Coordinate, Midpoint } from '../types/map';

/**
 * Named constants for all source and layer IDs.
 * Centralising them here means a typo in one place is a compile error,
 * not a silent runtime bug where the layer simply doesn't exist.
 */
export const SOURCE = {
  ROUTE: 'route',
  POINTS: 'route-points',
  MIDPOINTS: 'edit-midpoints',
} as const;

export const LAYER = {
  LINE: 'route-line',
  POINTS: 'route-points-layer',
  MIDPOINTS: 'edit-midpoints-layer',
} as const;

const EMPTY_COLLECTION: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

/**
 * Registers all GeoJSON sources and layers on a MapLibre map.
 * Called once inside the map's 'load' event.
 * Both the editor and the viewer call this same function — that's why it lives
 * in utils instead of in either hook.
 */
export function setupMapLayers(map: MaplibreMap): void {
  map.addSource(SOURCE.ROUTE, { type: 'geojson', data: EMPTY_COLLECTION });
  map.addSource(SOURCE.POINTS, { type: 'geojson', data: EMPTY_COLLECTION });
  map.addSource(SOURCE.MIDPOINTS, { type: 'geojson', data: EMPTY_COLLECTION });

  // The route path
  map.addLayer({
    id: LAYER.LINE,
    type: 'line',
    source: SOURCE.ROUTE,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#3b82f6', 'line-width': 3 },
  });

  // Waypoint circles
  map.addLayer({
    id: LAYER.POINTS,
    type: 'circle',
    source: SOURCE.POINTS,
    paint: {
      'circle-radius': 7,
      'circle-color': '#3b82f6',
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 2,
    },
  });

  // Edit midpoints — amber dots that appear between waypoints in edit mode
  map.addLayer({
    id: LAYER.MIDPOINTS,
    type: 'circle',
    source: SOURCE.MIDPOINTS,
    paint: {
      'circle-radius': 6,
      'circle-color': '#f59e0b',
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 2,
    },
  });
}

/** Pushes new route coordinates into the line and waypoint sources. */
export function updateRouteData(
  map: MaplibreMap,
  coordinates: Coordinate[]
): void {
  (map.getSource(SOURCE.ROUTE) as GeoJSONSource | undefined)?.setData({
    type: 'Feature',
    geometry: { type: 'LineString', coordinates },
    properties: {},
  });

  (map.getSource(SOURCE.POINTS) as GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: coordinates.map((coord, i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: coord },
      properties: { index: i },
    })),
  });
}

/** Replaces the midpoint source with a new set of midpoints (or clears it). */
export function updateMidpointData(
  map: MaplibreMap,
  midpoints: Midpoint[]
): void {
  (map.getSource(SOURCE.MIDPOINTS) as GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: midpoints.map((mp) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: mp.coordinate },
      // insertIndex is stored in properties so the mousedown handler can read it
      properties: { insertIndex: mp.insertIndex },
    })),
  });
}

/** Derives midpoints from an ordered list of route coordinates. */
export function computeMidpoints(coordinates: Coordinate[]): Midpoint[] {
  return coordinates.slice(0, -1).map((coord, i) => ({
    coordinate: [
      (coord[0] + coordinates[i + 1][0]) / 2,
      (coord[1] + coordinates[i + 1][1]) / 2,
    ],
    insertIndex: i + 1,
  }));
}

/**
 * Renders a live drag preview without touching Redux:
 * - The route line shows the new point already inserted
 * - The dragged midpoint follows the cursor; the rest stay in place
 */
export function previewDragInsertion(
  map: MaplibreMap,
  coords: Coordinate[],
  insertIndex: number,
  dragCoord: Coordinate
): void {
  (map.getSource(SOURCE.ROUTE) as GeoJSONSource | undefined)?.setData({
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: [
        ...coords.slice(0, insertIndex),
        dragCoord,
        ...coords.slice(insertIndex),
      ],
    },
    properties: {},
  });

  updateMidpointData(map, [
    ...computeMidpoints(coords).filter((mp) => mp.insertIndex !== insertIndex),
    { coordinate: dragCoord, insertIndex },
  ]);
}
