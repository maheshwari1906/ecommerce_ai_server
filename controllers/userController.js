const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { User } = require('../models');

/**
 * @desc    Get all users (Admin only)
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Build filter
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(filter)
  ]);

  ApiResponse.success(res, {
    users: users.map(user => user.toPublicProfile()),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  }, 'Users retrieved successfully');
});

/**
 * @desc    Get user by ID
 * @route   GET /api/users/:id
 * @access  Private/Admin
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password')
    .populate('wishlist', 'name price images ratings');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  ApiResponse.success(res, {
    user: user.toPublicProfile()
  }, 'User retrieved successfully');
});

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phoneNumber, avatar } = req.body;

  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phoneNumber) user.phoneNumber = phoneNumber;
  if (avatar) user.avatar = avatar;

  await user.save();

  ApiResponse.success(res, {
    user: user.toPublicProfile()
  }, 'Profile updated successfully');
});

/**
 * @desc    Add address to user
 * @route   POST /api/users/address
 * @access  Private
 */
const addAddress = asyncHandler(async (req, res) => {
  const { street, city, state, zipCode, country, isDefault } = req.body;

  const user = await User.findById(req.user._id);

  // If setting as default, remove default from other addresses
  if (isDefault) {
    user.addresses.forEach(addr => addr.isDefault = false);
  }

  user.addresses.push({
    street,
    city,
    state,
    zipCode,
    country: country || 'India',
    isDefault: isDefault || false
  });

  await user.save();

  ApiResponse.success(res, {
    addresses: user.addresses
  }, 'Address added successfully', 201);
});

/**
 * @desc    Update address
 * @route   PUT /api/users/address/:addressId
 * @access  Private
 */
const updateAddress = asyncHandler(async (req, res) => {
  const { street, city, state, zipCode, country, isDefault } = req.body;

  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  // If setting as default, remove default from other addresses
  if (isDefault) {
    user.addresses.forEach(addr => addr.isDefault = false);
  }

  if (street) address.street = street;
  if (city) address.city = city;
  if (state) address.state = state;
  if (zipCode) address.zipCode = zipCode;
  if (country) address.country = country;
  if (isDefault !== undefined) address.isDefault = isDefault;

  await user.save();

  ApiResponse.success(res, {
    addresses: user.addresses
  }, 'Address updated successfully');
});

/**
 * @desc    Delete address
 * @route   DELETE /api/users/address/:addressId
 * @access  Private
 */
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.addresses = user.addresses.filter(
    addr => addr._id.toString() !== req.params.addressId
  );

  await user.save();

  ApiResponse.success(res, {
    addresses: user.addresses
  }, 'Address deleted successfully');
});

/**
 * @desc    Add to wishlist
 * @route   POST /api/users/wishlist
 * @access  Private
 */
const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const user = await User.findById(req.user._id);

  // Check if already in wishlist
  if (user.wishlist.includes(productId)) {
    throw new ApiError(400, 'Product already in wishlist');
  }

  user.wishlist.push(productId);
  await user.save();

  ApiResponse.success(res, {
    wishlist: user.wishlist
  }, 'Added to wishlist successfully');
});

/**
 * @desc    Remove from wishlist
 * @route   DELETE /api/users/wishlist/:productId
 * @access  Private
 */
const removeFromWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.wishlist = user.wishlist.filter(
    id => id.toString() !== req.params.productId
  );

  await user.save();

  ApiResponse.success(res, {
    wishlist: user.wishlist
  }, 'Removed from wishlist successfully');
});

/**
 * @desc    Get user's wishlist
 * @route   GET /api/users/wishlist
 * @access  Private
 */
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name price images ratings category');

  ApiResponse.success(res, {
    wishlist: user.wishlist
  }, 'Wishlist retrieved successfully');
});

/**
 * @desc    Update user (Admin only)
 * @route   PUT /api/users/:id
 * @access  Private/Admin
 */
const updateUser = asyncHandler(async (req, res) => {
  const { name, email, role, isActive } = req.body;

  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (name) user.name = name;
  if (email) user.email = email;
  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  ApiResponse.success(res, {
    user: user.toPublicProfile()
  }, 'User updated successfully');
});

/**
 * @desc    Delete user (Admin only)
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Soft delete - set inactive
  user.isActive = false;
  await user.save();

  ApiResponse.success(res, null, 'User deleted successfully');
});

module.exports = {
  getAllUsers,
  getUserById,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  updateUser,
  deleteUser
};
