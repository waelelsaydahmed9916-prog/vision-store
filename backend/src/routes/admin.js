const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// Dashboard
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalProducts = await Product.countDocuments();
    const totalSales = await Order.aggregate([
      { $match: { orderStatus: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort('-createdAt')
      .limit(5);

    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      { $group: {
          _id: '$items.product',
          count: { $sum: '$items.quantity' },
          total: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalOrders,
        totalCustomers,
        totalProducts,
        totalSales: totalSales[0]?.total || 0
      },
      recentOrders,
      topProducts
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sales Report
router.get('/sales-report', protect, adminOnly, async (req, res) => {
  try {
    const { from, to } = req.query;
    let filter = { orderStatus: 'delivered' };

    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    const report = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$totalPrice' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Product Analytics
router.get('/product-analytics', protect, adminOnly, async (req, res) => {
  try {
    const analytics = await Product.find().select('name stock rating price');
    res.json({ success: true, analytics });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Users Management
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'customer' }).select('-password');
    res.json({ success: true, total: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Inventory Management
router.get('/inventory', protect, adminOnly, async (req, res) => {
  try {
    const { lowStock } = req.query;
    let filter = {};

    if (lowStock === 'true') {
      filter.stock = { $lt: 10 };
    }

    const inventory = await Product.find(filter).select('name stock price category');
    res.json({ success: true, total: inventory.length, inventory });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
