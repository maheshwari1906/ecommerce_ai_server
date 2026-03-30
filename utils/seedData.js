/**
 * Seed Data Utility
 * Creates sample data for testing the API
 * 
 * Sample Login Credentials:
 * Admin User:
 *   Email: admin@novastore.com
 *   Password: Admin@123
 * 
 * Regular User:
 *   Email: user@example.com
 *   Password: User@123
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Product } = require('../models');
const { connectDB, disconnectDB } = require('../db/db');

// Sample Users
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@novastore.com',
    password: 'Admin@123',
    phoneNumber: '9876543210',
    role: 'admin',
    isActive: true,
    addresses: [
      {
        street: '123 Admin Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India',
        isDefault: true
      }
    ]
  },
  {
    name: 'John Doe',
    email: 'user@example.com',
    password: 'User@123',
    phoneNumber: '9876543211',
    role: 'user',
    isActive: true,
    addresses: [
      {
        street: '456 User Avenue',
        city: 'Bangalore',
        state: 'Karnataka',
        zipCode: '560001',
        country: 'India',
        isDefault: true
      }
    ]
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'Jane@123',
    phoneNumber: '9876543212',
    role: 'user',
    isActive: true
  }
];

// Sample Products
const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and superior sound quality. Perfect for music lovers and professionals.',
    price: 2999,
    comparePrice: 3999,
    images: [
      { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', alt: 'Headphones' }
    ],
    category: 'electronics',
    subcategory: 'audio',
    brand: 'SoundMax',
    inventory: { quantity: 50, lowStockThreshold: 10 },
    tags: ['wireless', 'bluetooth', 'headphones', 'audio'],
    isActive: true,
    isFeatured: true,
    ratings: { average: 4.5, count: 128 }
  },
  {
    name: 'Smart Watch Pro',
    description: 'Advanced fitness tracking, heart rate monitoring, GPS, and smartphone notifications. Water-resistant up to 50 meters.',
    price: 4999,
    comparePrice: 5999,
    images: [
      { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', alt: 'Smart Watch' }
    ],
    category: 'electronics',
    subcategory: 'wearables',
    brand: 'TechFit',
    inventory: { quantity: 30, lowStockThreshold: 5 },
    tags: ['smartwatch', 'fitness', 'wearable', 'tech'],
    isActive: true,
    isFeatured: true,
    ratings: { average: 4.3, count: 89 }
  },
  {
    name: 'Cotton Casual T-Shirt',
    description: '100% organic cotton t-shirt. Comfortable, breathable, and perfect for everyday wear. Available in multiple colors.',
    price: 499,
    comparePrice: 799,
    images: [
      { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', alt: 'T-Shirt' }
    ],
    category: 'fashion',
    subcategory: 'men',
    brand: 'ComfortWear',
    inventory: { quantity: 100, lowStockThreshold: 20 },
    tags: ['tshirt', 'cotton', 'casual', 'fashion'],
    isActive: true,
    isFeatured: false,
    ratings: { average: 4.2, count: 245 }
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with cushioned sole and breathable mesh upper. Perfect for daily runs and gym workouts.',
    price: 2499,
    comparePrice: 3499,
    images: [
      { url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', alt: 'Running Shoes' }
    ],
    category: 'fashion',
    subcategory: 'footwear',
    brand: 'RunFast',
    inventory: { quantity: 40, lowStockThreshold: 10 },
    tags: ['shoes', 'running', 'sports', 'footwear'],
    isActive: true,
    isFeatured: true,
    ratings: { average: 4.6, count: 156 }
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated water bottle keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and eco-friendly.',
    price: 799,
    comparePrice: 999,
    images: [
      { url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500', alt: 'Water Bottle' }
    ],
    category: 'home',
    subcategory: 'kitchen',
    brand: 'EcoLife',
    inventory: { quantity: 75, lowStockThreshold: 15 },
    tags: ['bottle', 'water', 'eco-friendly', 'kitchen'],
    isActive: true,
    isFeatured: false,
    ratings: { average: 4.4, count: 78 }
  },
  {
    name: 'Yoga Mat',
    description: 'Non-slip yoga mat with extra cushioning. Perfect for yoga, pilates, and floor exercises. Includes carrying strap.',
    price: 1299,
    comparePrice: 1699,
    images: [
      { url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500', alt: 'Yoga Mat' }
    ],
    category: 'sports',
    subcategory: 'fitness',
    brand: 'FlexFit',
    inventory: { quantity: 60, lowStockThreshold: 12 },
    tags: ['yoga', 'fitness', 'mat', 'exercise'],
    isActive: true,
    isFeatured: true,
    ratings: { average: 4.7, count: 203 }
  },
  {
    name: 'Laptop Backpack',
    description: 'Water-resistant laptop backpack with padded compartment fits up to 15.6" laptops. Multiple compartments for organization.',
    price: 1499,
    comparePrice: 1999,
    images: [
      { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500', alt: 'Backpack' }
    ],
    category: 'fashion',
    subcategory: 'bags',
    brand: 'TravelPro',
    inventory: { quantity: 45, lowStockThreshold: 10 },
    tags: ['backpack', 'laptop', 'travel', 'bag'],
    isActive: true,
    isFeatured: false,
    ratings: { average: 4.3, count: 112 }
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with 2.4GHz connectivity. 12-month battery life and precision tracking.',
    price: 699,
    comparePrice: 999,
    images: [
      { url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500', alt: 'Wireless Mouse' }
    ],
    category: 'electronics',
    subcategory: 'accessories',
    brand: 'TechGear',
    inventory: { quantity: 80, lowStockThreshold: 15 },
    tags: ['mouse', 'wireless', 'computer', 'accessories'],
    isActive: true,
    isFeatured: false,
    ratings: { average: 4.1, count: 67 }
  }
];

/**
 * Seed the database with sample data
 */
const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('Starting database seeding...\n');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`Created user: ${user.email} (${user.role})`);
    }

    // Create products (assign to admin user)
    const adminUser = createdUsers.find(u => u.role === 'admin');
    const createdProducts = [];
    for (const productData of sampleProducts) {
      const product = await Product.create({
        ...productData,
        createdBy: adminUser._id
      });
      createdProducts.push(product);
      console.log(`Created product: ${product.name}`);
    }

    console.log('\n========================================');
    console.log('Database seeding completed successfully!');
    console.log('========================================\n');

    console.log('Sample Login Credentials:');
    console.log('-------------------------');
    console.log('Admin User:');
    console.log('  Email: admin@novastore.com');
    console.log('  Password: Admin@123');
    console.log('\nRegular User:');
    console.log('  Email: user@example.com');
    console.log('  Password: User@123');
    console.log('\n========================================\n');

    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${createdProducts.length} products`);

    // Disconnect from database
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleUsers, sampleProducts };
