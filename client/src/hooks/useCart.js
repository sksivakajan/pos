import { useSelector, useDispatch } from 'react-redux';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  updateItemDiscount,
  setCustomer,
  setDiscount,
  setCoupon,
  clearCoupon,
  setLoyaltyRedeem,
  clearCart,
  restoreCart,
  selectCartTotals,
} from '../features/cart/cartSlice';

export const useCart = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);
  const totals = useSelector(selectCartTotals);

  return {
    ...cart,
    totals,
    addToCart: (product) => dispatch(addToCart(product)),
    updateQuantity: (productId, quantity) => dispatch(updateQuantity({ productId, quantity })),
    removeFromCart: (productId) => dispatch(removeFromCart(productId)),
    updateItemDiscount: (productId, discount) => dispatch(updateItemDiscount({ productId, discount })),
    setCustomer: (customer) => dispatch(setCustomer(customer)),
    setDiscount: (type, value) => dispatch(setDiscount({ type, value })),
    setCoupon: (coupon, discount) => dispatch(setCoupon({ coupon, discount })),
    clearCoupon: () => dispatch(clearCoupon()),
    setLoyaltyRedeem: (points) => dispatch(setLoyaltyRedeem(points)),
    clearCart: () => dispatch(clearCart()),
    restoreCart: (sale) => dispatch(restoreCart(sale)),
  };
};
