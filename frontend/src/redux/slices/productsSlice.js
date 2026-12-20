import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../../api/axiosInstance';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const query = {};
      if (params.category) query.category = params.category;
      if (params.search) query.search = params.search;
      if (params.discount !== undefined && params.discount !== '') {
        query.discount = params.discount;
      }
      query.page = params.page || 1;
      query.limit = params.limit || 12;

      const { data } = await axiosInstance.get('/products', { params: query });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load products.'));
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/products/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load product details.'));
    }
  }
);

const initialState = {
  items: [],
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
  filters: {
    category: '',
    search: '',
    discount: '',
  },
  currentProduct: null,
  productReviews: [],
  isLoading: false,
  isDetailLoading: false,
  error: null,
  detailError: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProductFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
      state.productReviews = [];
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.products || [];
        state.page = action.payload.page || 1;
        state.limit = action.payload.limit || 12;
        state.total = action.payload.total || 0;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchProductById.pending, (state) => {
        state.isDetailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isDetailLoading = false;
        state.currentProduct = action.payload.product || null;
        state.productReviews = action.payload.reviews || [];
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isDetailLoading = false;
        state.detailError = action.payload;
      });
  },
});

export const { setProductFilters, clearCurrentProduct } = productsSlice.actions;
export default productsSlice.reducer;
