import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import routeReducer from './slices/routeSlice';

export const store = configureStore({
  reducer: {
    route: routeReducer,
  },
});

// Infer types directly from the store — stays in sync automatically when slices change
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Pre-typed hooks replace the generic useDispatch / useSelector throughout the app.
 * Components import these instead of the raw hooks so they never need to specify
 * RootState or AppDispatch at the call site.
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
