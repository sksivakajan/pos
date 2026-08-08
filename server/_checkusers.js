require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Customer = require('./models/Customer');
const Sale = require('./models/Sale');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Users:', await User.countDocuments());
    console.log('Categories:', await Category.countDocuments());
    console.log('Products:', await Product.countDocuments());
    console.log('Customers:', await Customer.countDocuments());
    console.log('Sales:', await Sale.countDocuments());
  } catch (e) {
    console.error('ERROR:', e.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
