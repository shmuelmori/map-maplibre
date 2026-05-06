import { createContext, useContext, type ReactNode } from 'react';
import type { Coordinate } from '../types/map';

/**
 * MapContext holds static configuration shared by every map instance in the app.
 *
 * Why Context here instead of Redux?
 * - This config doesn't change at runtime (no actions mutate it).
 * - It's not "app state" — it's more like a dependency injection:
 *   any component that mounts a map gets the same style and starting position.
 * - Putting static config in Redux would add noise to the store for no benefit.
 *
 * Rule of thumb:
 *   Redux  → frequently changing, widely shared app state (the route)
 *   Context → slowly changing config / shared services (map settings, theme, auth)
 */
export interface MapConfig {
  styleUrl: string;
  initialCenter: Coordinate;
  initialZoom: number;
}
const STYLE_URL = `https://api.maptiler.com/maps/hybrid-v4/style.json?key=kDiVSzuDbecb3fEkA28s`;

const DEFAULT_CONFIG: MapConfig = {
  // MapLibre demo tiles — free, no API key required
  styleUrl: STYLE_URL,
  initialCenter: [35.2137, 31.7683], // Jerusalem, Israel
  initialZoom: 8,
};

export const MapContext = createContext<MapConfig>(DEFAULT_CONFIG);

export function MapProvider({ children }: { children: ReactNode }) {
  return (
    <MapContext.Provider value={DEFAULT_CONFIG}>{children}</MapContext.Provider>
  );
}

export const useMapConfig = (): MapConfig => useContext(MapContext);
