import Wishlist from "../models/Wishlist.js";
import { catchAsync } from "../utils/catchAsync.js";

export const getWishlist = catchAsync(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate("products");
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  res.json({ success: true, wishlist });
});

export const toggleWishlistItem = catchAsync(async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });

  const idx = wishlist.products.findIndex((p) => String(p) === productId);
  let added;
  if (idx >= 0) {
    wishlist.products.splice(idx, 1);
    added = false;
  } else {
    wishlist.products.push(productId);
    added = true;
  }
  await wishlist.save();
  await wishlist.populate("products");
  res.json({ success: true, wishlist, added });
});

export const clearWishlist = catchAsync(async (req, res) => {
  await Wishlist.findOneAndUpdate({ user: req.user._id }, { products: [] });
  res.json({ success: true, message: "Wishlist cleared." });
});
