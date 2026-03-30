const express = require('express');
const router = express.Router();
const { cartController } = require('../controllers');
const { authenticate } = require('../middleware/auth');
const { validateCartItem } = require('../middleware/validate');

/**
 * @route   GET /api/cart
 * @desc    Get user's cart
 * @access  Private
 */
router.get('/', authenticate, cartController.getCart);

/**
 * @route   POST /api/cart/items
 * @desc    Add item to cart
 * @access  Private
 */
router.post('/items', authenticate, validateCartItem, cartController.addToCart);

/**
 * @route   PUT /api/cart/items/:itemId
 * @desc    Update cart item quantity
 * @access  Private
 */
router.put('/items/:itemId', authenticate, cartController.updateCartItem);

/**
 * @route   DELETE /api/cart/items/:itemId
 * @desc    Remove item from cart
 * @access  Private
 */
router.delete('/items/:itemId', authenticate, cartController.removeFromCart);

/**
 * @route   DELETE /api/cart
 * @desc    Clear cart
 * @access  Private
 */
router.delete('/', authenticate, cartController.clearCart);

/**
 * @route   POST /api/cart/coupon
 * @desc    Apply coupon
 * @access  Private
 */
router.post('/coupon', authenticate, cartController.applyCoupon);

/**
 * @route   DELETE /api/cart/coupon
 * @desc    Remove coupon
 * @access  Private
 */
router.delete('/coupon', authenticate, cartController.removeCoupon);

module.exports = router;
