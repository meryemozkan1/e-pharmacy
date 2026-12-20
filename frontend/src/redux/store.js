import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productsReducer from './slices/productsSlice';
import storesReducer from './slices/storesSlice';
import reviewsReducer from './slices/reviewsSlice';
import cartReducer from './slices/cartSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    stores: storesReducer,
    reviews: reviewsReducer,
    cart: cartReducer,
  },
});

export default store;
