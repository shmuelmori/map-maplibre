import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { Coordinate, RoutePoint } from '../../types/map';

/**
 * routeSlice — the single source of truth for the drawn route.
 *
 * Redux is the right tool here because:
 * - Multiple, unrelated components (editor + viewer) need the same data
 * - The data changes frequently (every click adds a point)
 * - We need predictable, traceable state mutations
 */

interface RouteState {
  points: RoutePoint[];
  editMode: boolean;
  viewerActiveIndex: number;
}

const initialState: RouteState = {
  points: [],
  editMode: false,
  viewerActiveIndex: 0,
};

export const routeSlice = createSlice({
  name: 'route',
  initialState,
  reducers: {
    addPoint(state, action: PayloadAction<Coordinate>) {
      state.points.push({ id: nanoid(), coordinate: action.payload });
      // Exit edit mode when the user adds a fresh point
      state.editMode = false;
    },

    // Used when the user drops a midpoint — inserts the new point between two existing ones
    insertPointAt(
      state,
      action: PayloadAction<{ coordinate: Coordinate; index: number }>
    ) {
      const { coordinate, index } = action.payload;
      state.points.splice(index, 0, { id: nanoid(), coordinate });
      // Stay in edit mode so the user can keep refining the route
    },

    setEditMode(state, action: PayloadAction<boolean>) {
      state.editMode = action.payload;
    },

    // Clamp to valid range so consumers never need to worry about out-of-bounds
    setViewerActiveIndex(state, action: PayloadAction<number>) {
      state.viewerActiveIndex = Math.max(
        0,
        Math.min(action.payload, state.points.length - 1)
      );
    },

    clearRoute(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { addPoint, insertPointAt, setEditMode, setViewerActiveIndex, clearRoute } =
  routeSlice.actions;

export default routeSlice.reducer;
