import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import cartReducer from '../features/cart/cartSlice';
import shiftReducer from '../features/shift/shiftSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    shift: shiftReducer,
  },
});

export default store;
