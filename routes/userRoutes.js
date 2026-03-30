const express = require('express');
const router = express.Router();
const { userController, authController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');

/**
 * @route   GET /api/users
 * @desc    Get all users (Admin only)
 * @access  Private/Admin
 */
router.get('/', authenticate, authorize('admin'), userController.getAllUsers);

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, authController.getMe);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', authenticate, userController.updateProfile);

/**
 * @route   GET /api/users/wishlist
 * @desc    Get user's wishlist
 * @access  Private
 */
router.get('/wishlist', authenticate, userController.getWishlist);

/**
 * @route   POST /api/users/wishlist
 * @desc    Add to wishlist
 * @access  Private
 */
router.post('/wishlist', authenticate, userController.addToWishlist);

/**
 * @route   DELETE /api/users/wishlist/:productId
 * @desc    Remove from wishlist
 * @access  Private
 */
router.delete('/wishlist/:productId', authenticate, userController.removeFromWishlist);

/**
 * @route   GET /api/users/address
 * @desc    Get user addresses
 * @access  Private
 */
router.get('/address', authenticate, async (req, res) => {
  const user = await require('../models').User.findById(req.user._id);
  res.json({
    success: true,
    addresses: user.addresses
  });
});

/**
 * @route   POST /api/users/address
 * @desc    Add address
 * @access  Private
 */
router.post('/address', authenticate, userController.addAddress);

/**
 * @route   PUT /api/users/address/:addressId
 * @desc    Update address
 * @access  Private
 */
router.put('/address/:addressId', authenticate, userController.updateAddress);

/**
 * @route   DELETE /api/users/address/:addressId
 * @desc    Delete address
 * @access  Private
 */
router.delete('/address/:addressId', authenticate, userController.deleteAddress);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID (Admin only)
 * @access  Private/Admin
 */
router.get('/:id', authenticate, authorize('admin'), validateId, userController.getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user (Admin only)
 * @access  Private/Admin
 */
router.put('/:id', authenticate, authorize('admin'), validateId, userController.updateUser);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user (Admin only)
 * @access  Private/Admin
 */
router.delete('/:id', authenticate, authorize('admin'), validateId, userController.deleteUser);

module.exports = router;
