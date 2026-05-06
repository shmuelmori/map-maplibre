// MapLibre uses [longitude, latitude] order — the opposite of GPS [lat, lng]
export type Coordinate = [number, number];

export interface RoutePoint {
  id: string;
  coordinate: Coordinate;
}

// A midpoint displayed between two consecutive route points during edit mode.
// When the user drops it, it gets inserted into the route at `insertIndex`.
export interface Midpoint {
  coordinate: Coordinate;
  insertIndex: number;
}
