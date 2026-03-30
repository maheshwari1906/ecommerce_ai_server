const express = require('express');
const router = express.Router();
const { orderController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');
const { validateOrder, validateId } = require('../middleware/validate');

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Private
 */
router.post('/', authenticate, validateOrder, orderController.createOrder);

/**
 * @route   GET /api/orders/my-orders
 * @desc    Get user's orders
 * @access  Private
 */
router.get('/my-orders', authenticate, orderController.getMyOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Private
 */
router.get('/:id', authenticate, validateId, orderController.getOrderById);

/**
 * @route   PUT /api/orders/:id/cancel
 * @desc    Cancel order
 * @access  Private
 */
router.put('/:id/cancel', authenticate, validateId, orderController.cancelOrder);

// Admin Routes

/**
 * @route   GET /api/orders
 * @desc    Get all orders (Admin)
 * @access  Private/Admin
 */
router.get('/', authenticate, authorize('admin'), orderController.getAllOrders);

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status (Admin)
 * @access  Private/Admin
 */
router.put('/:id/status', authenticate, authorize('admin'), validateId, orderController.updateOrderStatus);

/**
 * @route   PUT /api/orders/:id/payment
 * @desc    Update payment status (Admin)
 * @access  Private/Admin
 */
router.put('/:id/payment', authenticate, authorize('admin'), validateId, orderController.updatePaymentStatus);

module.exports = router;
