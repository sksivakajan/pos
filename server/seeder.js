require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Customer = require('./models/Customer');
const Coupon = require('./models/Coupon');
const Settings = require('./models/Settings');
const Sale = require('./models/Sale');
const Shift = require('./models/Shift');
const StockMovement = require('./models/StockMovement');
const Supplier = require('./models/Supplier');
const PurchaseOrder = require('./models/PurchaseOrder');

const categories = [
  'Beverages',
  'Dairy & Eggs',
  'Snacks & Confectionery',
  'Rice & Grains',
  'Personal Care',
  'Household',
];

const products = [
  { name: 'Elephant House Ginger Beer', barcode: '4790012345671', price: 120, costPrice: 90, category: 0, stock: 50 },
  { name: 'Coca Cola 500ml', barcode: '4890008100309', price: 150, costPrice: 110, category: 0, stock: 80 },
  { name: 'Lion Lager 625ml', barcode: '4790012345672', price: 450, costPrice: 350, category: 0, stock: 30 },
  { name: 'Nestle Milo 400g', barcode: '4890008100310', price: 890, costPrice: 720, category: 0, stock: 25 },
  { name: 'MD Orange Crush 1.5L', barcode: '4790012345673', price: 280, costPrice: 220, category: 0, stock: 3, lowStock: true },
  { name: 'Anchor Fresh Milk 1L', barcode: '4890008100311', price: 380, costPrice: 320, category: 1, stock: 40 },
  { name: 'Highland Fresh Milk 1L', barcode: '4890008100312', price: 360, costPrice: 300, category: 1, stock: 35 },
  { name: 'Anchor Butter 200g', barcode: '4890008100313', price: 650, costPrice: 520, category: 1, stock: 20 },
  { name: 'Happy Cow Cheese 200g', barcode: '4890008100314', price: 780, costPrice: 620, category: 1, stock: 15 },
  { name: 'Fresh Eggs (10 pack)', barcode: '4890008100315', price: 420, costPrice: 350, category: 1, stock: 2, lowStock: true, expiry: 14 },
  { name: 'Maliban Cream Cracker', barcode: '4890008100316', price: 85, costPrice: 65, category: 2, stock: 60 },
  { name: 'Munchee Chocolate Cream', barcode: '4890008100317', price: 45, costPrice: 32, category: 2, stock: 100 },
  { name: 'Tipi Tip Potato Chips', barcode: '4890008100318', price: 120, costPrice: 90, category: 2, stock: 45 },
  { name: 'Ritzbury Chocolate 100g', barcode: '4890008100319', price: 250, costPrice: 190, category: 2, stock: 30 },
  { name: 'Kist Mango Nectar 1L', barcode: '4890008100320', price: 320, costPrice: 250, category: 2, stock: 4, lowStock: true },
  { name: 'Keells Samba Rice 5kg', barcode: '4890008100321', price: 1250, costPrice: 1050, category: 3, stock: 25 },
  { name: 'Nadu Rice 5kg', barcode: '4890008100322', price: 1100, costPrice: 920, category: 3, stock: 30 },
  { name: 'Prima All Purpose Flour 1kg', barcode: '4890008100323', price: 280, costPrice: 220, category: 3, stock: 40 },
  { name: 'MD Coconut Milk 400ml', barcode: '4890008100324', price: 180, costPrice: 140, category: 3, stock: 50 },
  { name: 'Red Rice 1kg', barcode: '4890008100325', price: 320, costPrice: 260, category: 3, stock: 3, lowStock: true },
  { name: 'Signal Toothpaste 120g', barcode: '4890008100326', price: 350, costPrice: 280, category: 4, stock: 35 },
  { name: 'Sunlight Soap 100g', barcode: '4890008100327', price: 65, costPrice: 48, category: 4, stock: 80 },
  { name: 'Clogard Mouthwash 250ml', barcode: '4890008100328', price: 420, costPrice: 340, category: 4, stock: 20 },
  { name: 'Pears Soap 75g', barcode: '4890008100329', price: 95, costPrice: 72, category: 4, stock: 45 },
  { name: 'Lifebuoy Handwash 200ml', barcode: '4890008100330', price: 280, costPrice: 220, category: 4, stock: 2, lowStock: true, expiry: 20 },
  { name: 'Sunlight Dishwash 750ml', barcode: '4890008100331', price: 320, costPrice: 250, category: 5, stock: 40 },
  { name: 'Harpic Toilet Cleaner 500ml', barcode: '4890008100332', price: 450, costPrice: 360, category: 5, stock: 25 },
  { name: 'Vim Scouring Powder 500g', barcode: '4890008100333', price: 180, costPrice: 140, category: 5, stock: 30 },
  { name: 'Glade Air Freshener', barcode: '4890008100334', price: 550, costPrice: 440, category: 5, stock: 15 },
  { name: 'Clorox Bleach 1L', barcode: '4890008100335', price: 380, costPrice: 300, category: 5, stock: 4, lowStock: true },
];

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Customer.deleteMany(),
      Coupon.deleteMany(),
      Settings.deleteMany(),
      Sale.deleteMany(),
      Shift.deleteMany(),
      StockMovement.deleteMany(),
      Supplier.deleteMany(),
      PurchaseOrder.deleteMany(),
    ]);

    console.log('Data cleared');

    const users = await User.create([
      { name: 'Admin User', email: 'admin@pos.lk', password: 'Admin@123', role: 'admin', phone: '0771111111' },
      { name: 'Manager', email: 'manager@pos.lk', password: 'Manager@123', role: 'manager', phone: '0772222222' },
      { name: 'Kasun Perera', email: 'cashier@pos.lk', password: 'Cashier@123', role: 'cashier', phone: '0773333333' },
    ]);
    console.log('Users created');

    const categoryDocs = [];
    for (const name of categories) {
      const cat = await Category.create({ name });
      categoryDocs.push(cat);
    }
    console.log('Categories created');

    const productDocs = await Product.insertMany(
      products.map((p) => {
        const expiryDate = p.expiry
          ? new Date(Date.now() + p.expiry * 24 * 60 * 60 * 1000)
          : undefined;
        return {
          name: p.name,
          barcode: p.barcode,
          description: `${p.name} - Premium quality product`,
          price: p.price,
          costPrice: p.costPrice,
          images: [`https://via.placeholder.com/300x300?text=${encodeURIComponent(p.name.split(' ')[0])}`],
          category: categoryDocs[p.category]._id,
          stock: p.stock,
          lowStockThreshold: p.lowStock ? p.stock : 5,
          unit: 'pcs',
          expiryDate,
        };
      })
    );
    console.log('Products created');

    await Customer.insertMany([
      { name: 'Nimal Silva', phone: '0771234567', email: 'nimal@email.com', loyaltyPoints: 150, tier: 'regular', totalSpent: 15000, visitCount: 12 },
      { name: 'Kamala Fernando', phone: '0772345678', email: 'kamala@email.com', loyaltyPoints: 2500, tier: 'silver', totalSpent: 85000, visitCount: 45, storeCredit: 500 },
      { name: 'Sunil Jayawardena', phone: '0773456789', loyaltyPoints: 6500, tier: 'gold', totalSpent: 250000, visitCount: 120 },
      { name: 'Priya Wickramasinghe', phone: '0774567890', loyaltyPoints: 12000, tier: 'vip', totalSpent: 500000, visitCount: 200, storeCredit: 2000 },
      { name: 'Amara Perera', phone: '0775678901', loyaltyPoints: 50, tier: 'regular', totalSpent: 5000, visitCount: 3 },
    ]);
    console.log('Customers created');

    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 3);

    await Coupon.insertMany([
      { code: 'SAVE10', discountType: 'percentage', discountValue: 10, minOrderAmount: 500, maxUses: 100, expiryDate: expiry, createdBy: users[0]._id },
      { code: 'FLAT200', discountType: 'fixed', discountValue: 200, minOrderAmount: 1500, maxUses: 50, expiryDate: expiry, createdBy: users[0]._id },
      { code: 'WELCOME', discountType: 'percentage', discountValue: 15, minOrderAmount: 0, maxUses: 200, expiryDate: expiry, createdBy: users[0]._id },
    ]);
    console.log('Coupons created');

    await Settings.create({
      shopName: 'ShopLK Supermarket',
      address: '123 Main Street, Colombo 03',
      phone: '+94 11 234 5678',
      receiptFooter: 'Thank you! Come again!',
      taxPercentage: 0,
      loyaltyPointsPerHundred: 1,
      pointsValuePerHundred: 50,
      lowStockThreshold: 5,
      ownerWhatsApp: process.env.OWNER_WHATSAPP,
      ownerEmail: process.env.OWNER_EMAIL,
      thermalPrinterWidth: '80mm',
      language: 'en',
    });
    console.log('Settings created');

    console.log('\n--- Seed Complete ---');
    console.log('Admin: admin@pos.lk / Admin@123');
    console.log('Manager: manager@pos.lk / Manager@123');
    console.log('Cashier: cashier@pos.lk / Cashier@123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
