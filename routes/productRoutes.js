const express = require('express');
const router = express.Router();
const { productController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');
const { validateProduct, validateId, validatePagination } = require('../middleware/validate');

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
router.get('/', validatePagination, productController.getProducts);

/**
 * @route   GET /api/products/featured
 * @desc    Get featured products
 * @access  Public
 */
router.get('/featured', productController.getFeaturedProducts);

/**
 * @route   GET /api/products/categories
 * @desc    Get all categories
 * @access  Public
 */
router.get('/categories', productController.getCategories);

/**
 * @route   GET /api/products/category/:category
 * @desc    Get products by category
 * @access  Public
 */
router.get('/category/:category', productController.getProductsByCategory);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product
 * @access  Public
 */
router.get('/:id', validateId, productController.getProduct);

/**
 * @route   POST /api/products/:id/reviews
 * @desc    Add product review
 * @access  Private
 */
router.post('/:id/reviews', authenticate, validateId, productController.addReview);

/**
 * @route   POST /api/products
 * @desc    Create product
 * @access  Private/Admin
 */
router.post('/', authenticate, authorize('admin'), validateProduct, productController.createProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private/Admin
 */
router.put('/:id', authenticate, authorize('admin'), validateId, productController.updateProduct);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private/Admin
 */
router.delete('/:id', authenticate, authorize('admin'), validateId, productController.deleteProduct);

module.exports = router;
