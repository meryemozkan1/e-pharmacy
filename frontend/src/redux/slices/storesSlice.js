import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../../api/axiosInstance';

export const fetchNearestStores = createAsyncThunk(
  'stores/fetchNearest',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/stores/nearest');
      return data.stores || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load nearest stores.'));
    }
  }
);

export const fetchAllStores = createAsyncThunk(
  'stores/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/stores');
      return data.stores || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load stores.'));
    }
  }
);

const initialState = {
  nearest: [],
  all: [],
  isNearestLoading: false,
  isAllLoading: false,
  error: null,
};

const storesSlice = createSlice({
  name: 'stores',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearestStores.pending, (state) => {
        state.isNearestLoading = true;
        state.error = null;
      })
      .addCase(fetchNearestStores.fulfilled, (state, action) => {
        state.isNearestLoading = false;
        state.nearest = action.payload;
      })
      .addCase(fetchNearestStores.rejected, (state, action) => {
        state.isNearestLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllStores.pending, (state) => {
        state.isAllLoading = true;
        state.error = null;
      })
      .addCase(fetchAllStores.fulfilled, (state, action) => {
        state.isAllLoading = false;
        state.all = action.payload;
      })
      .addCase(fetchAllStores.rejected, (state, action) => {
        state.isAllLoading = false;
        state.error = action.payload;
      });
  },
});

export default storesSlice.reducer;
