/**
 * Models Index
 * Central export for all Mongoose models
 */

const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');
const Cart = require('./Cart');

module.exports = {
  User,
  Product,
  Order,
  Cart
};
