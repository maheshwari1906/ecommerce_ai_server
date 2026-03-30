const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { Cart, Product } = require('../models');

/**
 * @desc    Get user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name price images inventory stockStatus');

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  ApiResponse.success(res, {
    cart: {
      items: cart.items,
      totals: cart.totals,
      itemCount: cart.itemCount,
      coupon: cart.coupon
    }
  }, 'Cart retrieved successfully');
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart/items
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant } = req.body;

  // Check if product exists and is active
  const product = await Product.findOne({ _id: productId, isActive: true });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Check stock
  if (product.inventory.quantity < quantity) {
    throw new ApiError(400, 'Insufficient stock');
  }

  // Get or create cart
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  // Add item
  await cart.addItem(productId, quantity, variant);

  // Populate and return
  await cart.populate('items.product', 'name price images inventory stockStatus');

  ApiResponse.success(res, {
    cart: {
      items: cart.items,
      totals: cart.totals,
      itemCount: cart.itemCount
    }
  }, 'Item added to cart successfully');
});

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/items/:itemId
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  // Find item
  const cartItem = cart.items.id(req.params.itemId);
  if (!cartItem) {
    throw new ApiError(404, 'Item not found in cart');
  }

  // Check stock
  const product = await Product.findById(cartItem.product);
  if (product.inventory.quantity < quantity) {
    throw new ApiError(400, 'Insufficient stock');
  }

  // Update quantity
  await cart.updateQuantity(req.params.itemId, quantity);
  await cart.populate('items.product', 'name price images inventory stockStatus');

  ApiResponse.success(res, {
    cart: {
      items: cart.items,
      totals: cart.totals,
      itemCount: cart.itemCount
    }
  }, 'Cart item updated successfully');
});

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/items/:itemId
 * @access  Private
 */
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  await cart.removeItem(req.params.itemId);
  await cart.populate('items.product', 'name price images inventory stockStatus');

  ApiResponse.success(res, {
    cart: {
      items: cart.items,
      totals: cart.totals,
      itemCount: cart.itemCount
    }
  }, 'Item removed from cart successfully');
});

/**
 * @desc    Clear cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  await cart.clearCart();

  ApiResponse.success(res, {
    cart: {
      items: [],
      totals: { itemsTotal: 0, discount: 0, total: 0 },
      itemCount: 0
    }
  }, 'Cart cleared successfully');
});

/**
 * @desc    Apply coupon to cart
 * @route   POST /api/cart/coupon
 * @access  Private
 */
const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;

  // TODO: Implement coupon validation logic
  // For now, return a sample coupon
  const sampleCoupons = {
    'SAVE10': { discount: 10, discountType: 'percentage' },
    'SAVE20': { discount: 20, discountType: 'percentage' },
    'FLAT50': { discount: 50, discountType: 'fixed' }
  };

  const coupon = sampleCoupons[code.toUpperCase()];

  if (!coupon) {
    throw new ApiError(400, 'Invalid coupon code');
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  cart.coupon = {
    code: code.toUpperCase(),
    ...coupon
  };

  await cart.save();
  await cart.populate('items.product', 'name price images inventory stockStatus');

  ApiResponse.success(res, {
    cart: {
      items: cart.items,
      totals: cart.totals,
      itemCount: cart.itemCount,
      coupon: cart.coupon
    }
  }, 'Coupon applied successfully');
});

/**
 * @desc    Remove coupon from cart
 * @route   DELETE /api/cart/coupon
 * @access  Private
 */
const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  cart.coupon = undefined;
  await cart.save();
  await cart.populate('items.product', 'name price images inventory stockStatus');

  ApiResponse.success(res, {
    cart: {
      items: cart.items,
      totals: cart.totals,
      itemCount: cart.itemCount
    }
  }, 'Coupon removed successfully');
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon
};
