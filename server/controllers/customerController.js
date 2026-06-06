const Customer = require('../models/Customer');
const Sale = require('../models/Sale');
const { normalizePhoneE164 } = require('../utils/phoneFormat');

const getCustomers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      const trimmed = String(search).trim();
      const digits = trimmed.replace(/\D/g, '');
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const conditions = [{ name: { $regex: escaped, $options: 'i' } }];

      if (digits.length >= 3) {
        conditions.push({ phone: { $regex: digits } });
      }
      if (digits.length >= 9) {
        conditions.push({ phone: { $regex: `${digits.slice(-9)}$` } });
      }
      if (!digits.length) {
        conditions.push({ phone: { $regex: escaped, $options: 'i' } });
      }

      query.$or = conditions;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [customers, total] = await Promise.all([
      Customer.find(query).sort({ name: 1 }).skip(skip).limit(Number(limit)),
      Customer.countDocuments(query),
    ]);

    res.json({ customers, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const sales = await Sale.find({ customer: customer._id, status: 'completed' })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('receiptNumber totalAmount createdAt paymentMethod');

    res.json({ customer, sales });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const findCustomerByPhone = async (phoneInput) => {
  const normalized = normalizePhoneE164(phoneInput);
  if (!normalized) return null;

  const suffix = normalized.replace(/\D/g, '').slice(-9);
  return Customer.findOne({
    $or: [
      { phone: normalized },
      { phone: phoneInput },
      { phone: { $regex: `${suffix}$` } },
    ],
  });
};

const createCustomer = async (req, res) => {
  try {
    const phone = normalizePhoneE164(req.body.phone);
    if (!phone) {
      return res.status(400).json({ message: 'Valid phone number is required' });
    }

    const existing = await findCustomerByPhone(req.body.phone);
    if (existing) {
      return res.status(400).json({
        message: 'Phone number already registered',
        customer: existing,
      });
    }

    const customer = await Customer.create({
      ...req.body,
      phone,
    });
    res.status(201).json(customer);
  } catch (error) {
    if (error.code === 11000) {
      const existing = await findCustomerByPhone(req.body.phone);
      return res.status(400).json({
        message: 'Phone number already registered',
        customer: existing || undefined,
      });
    }
    res.status(500).json({ message: error.message });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.phone) {
      updates.phone = normalizePhoneE164(updates.phone);
      if (!updates.phone) {
        return res.status(400).json({ message: 'Valid phone number is required' });
      }

      const existing = await findCustomerByPhone(updates.phone);
      if (existing && existing._id.toString() !== req.params.id) {
        return res.status(400).json({ message: 'Phone number already registered' });
      }
    }

    const customer = await Customer.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateLoyaltyPoints = async (req, res) => {
  try {
    const { points, action } = req.body;
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (action === 'add') {
      customer.loyaltyPoints += points;
    } else if (action === 'deduct') {
      customer.loyaltyPoints = Math.max(0, customer.loyaltyPoints - points);
    }

    customer.updateTier();
    await customer.save();
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addStoreCredit = async (req, res) => {
  try {
    const { amount } = req.body;
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    customer.storeCredit += Number(amount);
    await customer.save();
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const salesCount = await Sale.countDocuments({ customer: customer._id });
    if (salesCount > 0) {
      return res.status(400).json({
        message: `Cannot delete — customer has ${salesCount} sale(s). Edit instead.`,
      });
    }

    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  updateLoyaltyPoints,
  addStoreCredit,
  deleteCustomer,
};
