import Address from "../models/Address.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";

export const getAddresses = catchAsync(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, addresses });
});

export const createAddress = catchAsync(async (req, res) => {
  const count = await Address.countDocuments({ user: req.user._id });
  const isDefault = req.body.isDefault || count === 0;
  if (isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const address = await Address.create({ ...req.body, user: req.user._id, isDefault });
  res.status(201).json({ success: true, address });
});

export const updateAddress = catchAsync(async (req, res) => {
  if (req.body.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const address = await Address.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, {
    new: true,
    runValidators: true,
  });
  if (!address) throw new ApiError(404, "Address not found.");
  res.json({ success: true, address });
});

export const deleteAddress = catchAsync(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) throw new ApiError(404, "Address not found.");
  res.json({ success: true, message: "Address deleted." });
});

export const setDefaultAddress = catchAsync(async (req, res) => {
  await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isDefault: true },
    { new: true }
  );
  if (!address) throw new ApiError(404, "Address not found.");
  res.json({ success: true, address });
});
