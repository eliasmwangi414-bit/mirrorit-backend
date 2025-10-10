// utils/seedData.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const Category = require('../models/category');
const Product = require('../models/product');
const User = require('../models/user');

dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGODB_URI);

const categories = [
  {
    name: 'Electronics',
    description: 'Latest electronic gadgets and devices',
    featured: true
  },
  {
    name: 'Clothing',
    description: 'Fashionable clothing for everyone',
    featured: true
  },
  {
    name: 'Home & Kitchen',
    description: 'Everything for your home and kitchen',
    featured: false
  },
  {
    name: 'Books',
    description: 'Books for all ages and interests',
    featured: false
  }
];

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'High-quality wireless headphones with noise cancellation',
    price: 99.99,
    comparePrice: 129.99,
    quantity: 50,
    category: null, // Will be set dynamically
    brand: 'AudioTech',
    featured: true,
    images: [{
      url: '/uploads/images/headphones-1.jpg',
      alt: 'Wireless Bluetooth Headphones',
      isPrimary: true
    }]
  },
  {
    name: 'Smart Watch Pro',
    description: 'Advanced smartwatch with health monitoring features',
    price: 199.99,
    comparePrice: 249.99,
    quantity: 30,
    category: null,
    brand: 'TechWear',
    featured: true,
    images: [{
      url: '/uploads/images/smartwatch-1.jpg',
      alt: 'Smart Watch Pro',
      isPrimary: true
    }]
  }
];

const importData = async () => {
  try {
    // Clear existing data
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed...'.red);

    // Create categories
    const createdCategories = await Category.insertMany(categories);
    console.log('Categories Imported...'.green);

    // Create admin user
    await User.create({
      name: 'Admin User',
      email: 'admin@mirroit.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890'
    });

    // Create regular user
    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      phone: '+1234567891'
    });

    console.log('Users Imported...'.green);

    // Update products with category IDs
    const electronicsCategory = createdCategories.find(cat => cat.name === 'Electronics');
    const sampleProducts = products.map(product => ({
      ...product,
      category: electronicsCategory._id
    }));

    await Product.insertMany(sampleProducts);
    console.log('Products Imported...'.green);

    console.log('Data Import Successful!'.green.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed...'.red.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}