import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, { getErrorMessage } from '../../api/axiosInstance';

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/cart');
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load cart.'));
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity, action = 'set' }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put('/cart/update', {
        productId,
        quantity,
        action,
      });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update cart.'));
    }
  }
);

export const checkoutCart = createAsyncThunk(
  'cart/checkout',
  async (orderData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/cart/checkout', orderData);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Checkout failed.'));
    }
  }
);

const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false,
  isUpdating: false,
  isCheckingOut: false,
  lastOrder: null,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCart: () => initialState,
    clearLastOrder: (state) => {
      state.lastOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items || [];
        state.totalItems = action.payload.totalItems || 0;
        state.totalPrice = action.payload.totalPrice || 0;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateCartItem.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.items = action.payload.items || [];
        state.totalItems = action.payload.totalItems || 0;
        state.totalPrice = action.payload.totalPrice || 0;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      .addCase(checkoutCart.pending, (state) => {
        state.isCheckingOut = true;
        state.error = null;
      })
      .addCase(checkoutCart.fulfilled, (state, action) => {
        state.isCheckingOut = false;
        state.items = [];
        state.totalItems = 0;
        state.totalPrice = 0;
        state.lastOrder = action.payload.order || null;
      })
      .addCase(checkoutCart.rejected, (state, action) => {
        state.isCheckingOut = false;
        state.error = action.payload;
      });
  },
});

export const { resetCart, clearLastOrder } = cartSlice.actions;
export default cartSlice.reducer;
