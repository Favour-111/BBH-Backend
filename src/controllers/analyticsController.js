import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Booking from "../models/Booking.js";
import Collaboration from "../models/Collaboration.js";
import Message from "../models/Message.js";
import { catchAsync } from "../utils/catchAsync.js";

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

export const getDashboardStats = catchAsync(async (req, res) => {
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const startOfLastMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);

  const [
    totalOrders,
    ordersThisMonth,
    ordersLastMonth,
    revenueAgg,
    revenueThisMonthAgg,
    totalCustomers,
    customersThisMonth,
    totalProducts,
    productsThisMonth,
    pendingOrders,
    lowStockProducts,
    recentOrders,
    topProducts,
    salesOverTime,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Order.countDocuments({ createdAt: { $gte: startOfLastMonth, $lt: startOfMonth } }),
    Order.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.aggregate([
      { $match: { paymentStatus: "paid", createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ role: "customer", createdAt: { $gte: startOfMonth } }),
    Product.countDocuments(),
    Product.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Order.countDocuments({ orderStatus: "pending" }),
    Product.find({ stock: { $gt: 0, $lte: 5 } }).select("name images stock").limit(6),
    Order.find().sort({ createdAt: -1 }).limit(5).populate("user", "name"),
    Product.find({ soldCount: { $gt: 0 } }).sort({ soldCount: -1 }).limit(5).select("name images soldCount price salePrice"),
    Order.aggregate([
      { $match: { paymentStatus: "paid", createdAt: { $gte: daysAgo(30) } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const revenue = revenueAgg[0]?.total || 0;
  const revenueThisMonth = revenueThisMonthAgg[0]?.total || 0;
  const customerGrowth = await User.aggregate([
    { $match: { role: "customer" } },
    { $group: { _id: null, returning: { $sum: { $cond: [{ $ne: ["$luxePoints", 0] }, 1, 0] } }, total: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    stats: {
      totalOrders,
      ordersThisMonth,
      ordersGrowth: ordersLastMonth ? (((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100).toFixed(1) : 0,
      revenue,
      revenueThisMonth,
      totalCustomers,
      customersThisMonth,
      totalProducts,
      productsThisMonth,
      pendingOrders,
    },
    lowStockProducts,
    recentOrders,
    topProducts,
    salesOverTime,
  });
});

export const getAnalytics = catchAsync(async (req, res) => {
  const range = Number(req.query.days) || 30;

  const [revenueOverTime, ordersOverTime, categoryPerformance, customerGrowth, orderAgg, bookingsCount, collabsCount, messagesCount] =
    await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: "paid", createdAt: { $gte: daysAgo(range) } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$total" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: daysAgo(range) } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $unwind: "$products" },
        {
          $lookup: { from: "products", localField: "products.product", foreignField: "_id", as: "p" },
        },
        { $unwind: "$p" },
        { $group: { _id: "$p.category", revenue: { $sum: { $multiply: ["$products.price", "$products.quantity"] } } } },
        { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "cat" } },
        { $unwind: "$cat" },
        { $project: { name: "$cat.name", revenue: 1 } },
        { $sort: { revenue: -1 } },
      ]),
      User.aggregate([
        { $match: { role: "customer", createdAt: { $gte: daysAgo(range) } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } },
      ]),
      Booking.countDocuments(),
      Collaboration.countDocuments(),
      Message.countDocuments(),
    ]);

  const totalRevenue = orderAgg[0]?.total || 0;
  const totalOrders = orderAgg[0]?.count || 0;
  const avgOrderValue = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;

  res.json({
    success: true,
    revenueOverTime,
    ordersOverTime,
    categoryPerformance,
    customerGrowth,
    summary: { totalRevenue, totalOrders, avgOrderValue, bookingsCount, collabsCount, messagesCount },
  });
});
