// ============================================================
// resourceSlice.js - REDUX TOOLKIT demonstration (global state)
// What is stored here: two small UI settings for the stock pages.
//   categoryFilter : which resource category the Resources page shows
//   lowStockLimit  : "stock at or below this number is LOW"
// The Resources page changes them; the Dashboard also reads lowStockLimit.
// (The resources themselves are server data, so they live in React Query.)
// ============================================================
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  categoryFilter: 'All',
  lowStockLimit: 10,
};

// createSlice builds the reducer AND the action creators for us.
// Inside a reducer Redux Toolkit lets us "mutate" state - it secretly uses
// Immer to produce a new immutable copy.
const resourceSlice = createSlice({
  name: 'resources',
  initialState,
  reducers: {
    setCategoryFilter: (state, action) => {
      state.categoryFilter = action.payload;
    },
    setLowStockLimit: (state, action) => {
      state.lowStockLimit = action.payload;
    },
    resetResourceView: () => initialState,
  },
});

export const { setCategoryFilter, setLowStockLimit, resetResourceView } = resourceSlice.actions;
export default resourceSlice.reducer;

/* ---- Asynchronous logic overview (not used in this project) ----
   Reducers must be pure, so they cannot call the server. Redux Toolkit has
   createAsyncThunk for that:

     export const loadStock = createAsyncThunk('resources/load', () => api.getResources());
     // extraReducers: builder.addCase(loadStock.pending / fulfilled / rejected, ...)

   We use TanStack React Query for server data instead, because it already gives
   loading, error, caching and refetching without writing that code ourselves. */
