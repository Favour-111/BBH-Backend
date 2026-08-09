import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { createNotification } from "../utils/notify.js";
import { logActivity } from "../utils/logActivity.js";

// Public: list products with filters, search, sort, pagination
export const getProducts = catchAsync(async (req, res) => {
  const {
    search,
    category,
    status,
    stockStatus,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    featured,
    bestSeller,
    newArrival,
    hasVideo,
    admin,
  } = req.query;

  const query = {};
  if (!admin) query.status = "published";
  else if (status) query.status = status;

  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) query.category = cat._id;
    else if (category === "new-arrivals") query.newArrival = true;
    else if (category === "best-sellers") query.bestSeller = true;
  }
  if (search) query.$text = { $search: search };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (stockStatus === "in-stock") query.stock = { $gt: 0 };
  if (stockStatus === "out-of-stock") query.stock = { $lte: 0 };
  if (stockStatus === "low-stock") query.stock = { $gt: 0, $lte: 5 };
  if (featured) query.featured = true;
  if (bestSeller) query.bestSeller = true;
  if (newArrival) query.newArrival = true;
  if (hasVideo) query["videos.0"] = { $exists: true };

  const sortMap = {
    newest: { createdAt: -1 },
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    "best-selling": { soldCount: -1 },
    rating: { ratingAvg: -1 },
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Number(limit));

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("category", "name slug")
      .sort(sortMap[sort] || sortMap.newest)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    products,
    pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum), limit: limitNum },
  });
});

export const getProductBySlug = catchAsync(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found.");
  product.viewCount += 1;
  await product.save();

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    status: "published",
  }).limit(8);

  res.json({ success: true, product, related });
});

export const getProductById = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ success: true, product });
});

export const createProduct = catchAsync(async (req, res) => {
  const product = await Product.create(req.body);
  if (product.stock <= 5) {
    await createNotification({
      type: "low-stock",
      title: "New product added with low stock",
      message: `${product.name} was created with only ${product.stock} in stock.`,
    });
  }
  await logActivity(req, { action: "Product created", description: `Created product "${product.name}"` });
  res.status(201).json({ success: true, product });
});

export const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new ApiError(404, "Product not found.");
  await logActivity(req, { action: "Product edited", description: `Edited product "${product.name}"` });
  res.json({ success: true, product });
});

export const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, "Product not found.");
  await logActivity(req, { action: "Product deleted", description: `Deleted product "${product.name}"` });
  res.json({ success: true, message: "Product deleted." });
});

export const duplicateProduct = catchAsync(async (req, res) => {
  const original = await Product.findById(req.params.id).lean();
  if (!original) throw new ApiError(404, "Product not found.");
  delete original._id;
  delete original.slug;
  delete original.sku;
  original.name = `${original.name} (Copy)`;
  original.status = "draft";
  const copy = await Product.create(original);
  await logActivity(req, { action: "Product duplicated", description: `Duplicated "${original.name}"` });
  res.status(201).json({ success: true, product: copy });
});

export const getProductStats = catchAsync(async (req, res) => {
  const [total, published, draft, outOfStock, lowStock] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ status: "published" }),
    Product.countDocuments({ status: "draft" }),
    Product.countDocuments({ stock: { $lte: 0 } }),
    Product.countDocuments({ stock: { $gt: 0, $lte: 5 } }),
  ]);
  res.json({ success: true, stats: { total, published, draft, outOfStock, lowStock } });
});
