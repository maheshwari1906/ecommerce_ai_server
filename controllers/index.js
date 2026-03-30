/**
 * Controllers Index
 * Central export for all controllers
 */

const authController = require('./authController');
const userController = require('./userController');
const productController = require('./productController');
const cartController = require('./cartController');
const orderController = require('./orderController');

module.exports = {
  authController,
  userController,
  productController,
  cartController,
  orderController
};
