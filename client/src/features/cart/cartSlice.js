import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    customer: null,
    discountType: 'none',
    discountValue: 0,
    coupon: null,
    couponDiscount: 0,
    loyaltyRedeem: 0,
    taxRate: 0,
    settings: null,
  },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const existing = state.items.find((item) => item.productId === product._id);
      if (existing) {
        if (existing.quantity < product.stock) {
          existing.quantity += 1;
        }
      } else if (product.stock > 0) {
        state.items.push({
          productId: product._id,
          name: product.name,
          barcode: product.barcode,
          price: product.price,
          costPrice: product.costPrice,
          quantity: 1,
          unit: product.unit,
          stock: product.stock,
          itemDiscount: 0,
          image: product.images?.[0],
        });
      }
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i.productId !== productId);
        } else if (quantity <= item.stock) {
          item.quantity = quantity;
        }
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    updateItemDiscount: (state, action) => {
      const { productId, discount } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item) item.itemDiscount = discount;
    },
    setCustomer: (state, action) => {
      state.customer = action.payload;
    },
    setDiscount: (state, action) => {
      state.discountType = action.payload.type;
      state.discountValue = action.payload.value;
    },
    setCoupon: (state, action) => {
      state.coupon = action.payload.coupon;
      state.couponDiscount = action.payload.discount;
    },
    clearCoupon: (state) => {
      state.coupon = null;
      state.couponDiscount = 0;
    },
    setLoyaltyRedeem: (state, action) => {
      state.loyaltyRedeem = action.payload;
    },
    setSettings: (state, action) => {
      state.settings = action.payload;
      state.taxRate = action.payload?.taxPercentage || 0;
    },
    restoreCart: (state, action) => {
      const sale = action.payload;
      state.items = sale.items.map((item) => ({
        productId: item.product?._id || item.product,
        name: item.name,
        barcode: item.barcode,
        price: item.price,
        costPrice: item.costPrice,
        quantity: item.quantity,
        unit: item.unit,
        stock: 999,
        itemDiscount: item.itemDiscount || 0,
      }));
      state.customer = sale.customer;
      state.discountType = sale.discountType;
      state.discountValue = sale.discountValue;
    },
    clearCart: (state) => {
      state.items = [];
      state.customer = null;
      state.discountType = 'none';
      state.discountValue = 0;
      state.coupon = null;
      state.couponDiscount = 0;
      state.loyaltyRedeem = 0;
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  updateItemDiscount,
  setCustomer,
  setDiscount,
  setCoupon,
  clearCoupon,
  setLoyaltyRedeem,
  setSettings,
  restoreCart,
  clearCart,
} = cartSlice.actions;

export const selectCartTotals = (state) => {
  const { items, discountType, discountValue, couponDiscount, loyaltyRedeem, taxRate, settings } = state.cart;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemDiscountTotal = items.reduce((sum, item) => sum + (item.itemDiscount || 0), 0);

  let billDiscount = 0;
  if (discountType === 'percentage') billDiscount = (subtotal * discountValue) / 100;
  else if (discountType === 'fixed') billDiscount = discountValue;

  const loyaltyDiscount = settings
    ? (loyaltyRedeem / 100) * (settings.pointsValuePerHundred || 50)
    : 0;

  const taxable = subtotal - itemDiscountTotal - billDiscount - couponDiscount - loyaltyDiscount;
  const tax = (taxable * taxRate) / 100;
  const total = Math.max(0, taxable + tax);

  return { subtotal, itemDiscountTotal, billDiscount, couponDiscount, loyaltyDiscount, tax, total };
};

export default cartSlice.reducer;
