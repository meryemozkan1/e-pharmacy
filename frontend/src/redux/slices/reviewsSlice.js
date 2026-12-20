import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../../api/axiosInstance';

export const fetchCustomerReviews = createAsyncThunk(
  'reviews/fetchCustomerReviews',
  async (limit, { rejectWithValue }) => {
    try {
      const params = limit ? { limit } : undefined;
      const { data } = await axiosInstance.get('/customer-reviews', { params });
      return data.reviews || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load reviews.'));
    }
  }
);

const initialState = {
  items: [],
  isLoading: false,
  error: null,
};

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerReviews.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCustomerReviews.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchCustomerReviews.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export default reviewsSlice.reducer;
