// The Redux store: one object that holds all Redux state.
import { configureStore } from '@reduxjs/toolkit';
import resourceReducer from './resourceSlice.js';

export const store = configureStore({
  reducer: {
    resources: resourceReducer, // state.resources.categoryFilter, state.resources.lowStockLimit
  },
});
