const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { Order, Cart, Product } = require('../models');

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentInfo,
    priceBreakdown
  } = req.body;

  // Validate products and calculate totals
  let itemsPrice = 0;
  const validatedItems = [];

  for (const item of orderItems) {
    const product = await Product.findById(item.productId);

    if (!product || !product.isActive) {
      throw new ApiError(404, `Product not found: ${item.productId}`);
    }

    if (product.inventory.quantity < item.quantity) {
      throw new ApiError(400, `Insufficient stock for ${product.name}`);
    }

    itemsPrice += product.price * item.quantity;

    validatedItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0]?.url || '',
      price: product.price,
      quantity: item.quantity,
      variant: item.variant
    });

    // Update inventory
    product.inventory.quantity -= item.quantity;
    await product.save();
  }

  // Create order
  const order = await Order.create({
    user: req.user._id,
    orderItems: validatedItems,
    shippingAddress,
    paymentInfo,
    priceBreakdown: {
      ...priceBreakdown,
      itemsPrice,
      totalPrice: priceBreakdown.totalPrice || itemsPrice + (priceBreakdown.shippingPrice || 0) + (priceBreakdown.taxPrice || 0) - (priceBreakdown.discountPrice || 0)
    },
    statusHistory: [{ status: 'pending', note: 'Order placed' }]
  });

  // Clear cart after successful order
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], coupon: undefined }
  );

  ApiResponse.success(res, {
    order
  }, 'Order created successfully', 201);
});

/**
 * @desc    Get user's orders
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .populate('orderItems.product', 'name images')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Order.countDocuments({ user: req.user._id })
  ]);

  ApiResponse.success(res, {
    orders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  }, 'Orders retrieved successfully');
});

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id
  }).populate('orderItems.product', 'name images');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  ApiResponse.success(res, {
    order
  }, 'Order retrieved successfully');
});

/**
 * @desc    Cancel order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Only allow cancellation of pending or processing orders
  if (!['pending', 'processing'].includes(order.orderStatus)) {
    throw new ApiError(400, 'Order cannot be cancelled');
  }

  // Restore inventory
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { 'inventory.quantity': item.quantity } }
    );
  }

  order.orderStatus = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    note: 'Cancelled by user'
  });

  await order.save();

  ApiResponse.success(res, {
    order
  }, 'Order cancelled successfully');
});

/**
 * @desc    Get all orders (Admin)
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  // Build filter
  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;
  if (req.query.userId) filter.user = req.query.userId;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name images')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Order.countDocuments(filter)
  ]);

  // Calculate totals
  const totalAmount = await Order.aggregate([
    { $match: { paymentInfo: { status: 'completed' } } },
    { $group: { _id: null, total: { $sum: '$priceBreakdown.totalPrice' } } }
  ]);

  ApiResponse.success(res, {
    orders,
    stats: {
      totalAmount: totalAmount[0]?.total || 0,
      totalOrders: total
    },
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  }, 'Orders retrieved successfully');
});

/**
 * @desc    Update order status (Admin)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  order.orderStatus = status;
  order.statusHistory.push({
    status,
    note: note || `Status updated to ${status}`,
    timestamp: new Date()
  });

  if (status === 'delivered') {
    order.deliveredAt = new Date();
  }

  await order.save();

  ApiResponse.success(res, {
    order
  }, 'Order status updated successfully');
});

/**
 * @desc    Update payment status (Admin)
 * @route   PUT /api/orders/:id/payment
 * @access  Private/Admin
 */
const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { status, transactionId } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  order.paymentInfo.status = status;
  if (transactionId) order.paymentInfo.transactionId = transactionId;
  if (status === 'completed') order.paymentInfo.paidAt = new Date();

  await order.save();

  ApiResponse.success(res, {
    order
  }, 'Payment status updated successfully');
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus
};
