const mongoose = require('mongoose');

/**
 * Cart Item Schema (Embedded)
 */
const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity cannot be less than 1'],
    default: 1
  },
  variant: {
    name: { type: String },
    option: { type: String }
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Cart Schema
 */
const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // One cart per user
  },
  items: [cartItemSchema],
  coupon: {
    code: { type: String },
    discount: { type: Number },
    discountType: { type: String, enum: ['percentage', 'fixed'] }
  }
}, {
  timestamps: true
});

/**
 * Virtual for cart totals
 */
cartSchema.virtual('totals').get(function() {
  const itemsTotal = this.items.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);

  let discountAmount = 0;
  if (this.coupon && this.coupon.code) {
    if (this.coupon.discountType === 'percentage') {
      discountAmount = (itemsTotal * this.coupon.discount) / 100;
    } else {
      discountAmount = this.coupon.discount;
    }
  }

  return {
    itemsTotal,
    discount: discountAmount,
    total: Math.max(0, itemsTotal - discountAmount)
  };
});

/**
 * Virtual for item count
 */
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

/**
 * Method to add item to cart
 */
cartSchema.methods.addItem = async function(productId, quantity = 1, variant = null) {
  const existingItemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString() &&
    JSON.stringify(item.variant) === JSON.stringify(variant)
  );

  if (existingItemIndex >= 0) {
    this.items[existingItemIndex].quantity += quantity;
  } else {
    this.items.push({ product: productId, quantity, variant });
  }

  return await this.save();
};

/**
 * Method to remove item from cart
 */
cartSchema.methods.removeItem = async function(itemId) {
  this.items = this.items.filter(item => item._id.toString() !== itemId);
  return await this.save();
};

/**
 * Method to update item quantity
 */
cartSchema.methods.updateQuantity = async function(itemId, quantity) {
  const item = this.items.find(item => item._id.toString() === itemId);
  if (item) {
    item.quantity = quantity;
    return await this.save();
  }
  throw new Error('Item not found in cart');
};

/**
 * Method to clear cart
 */
cartSchema.methods.clearCart = async function() {
  this.items = [];
  this.coupon = undefined;
  return await this.save();
};

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
