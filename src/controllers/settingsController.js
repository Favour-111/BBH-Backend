import Settings from "../models/Settings.js";
import ShippingZone from "../models/ShippingZone.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";

export const getSettings = catchAsync(async (req, res) => {
  let settings = await Settings.findOne({ key: "site" });
  if (!settings) settings = await Settings.create({ key: "site" });
  res.json({ success: true, settings });
});

export const updateSettings = catchAsync(async (req, res) => {
  const settings = await Settings.findOneAndUpdate({ key: "site" }, { $set: req.body }, {
    new: true,
    upsert: true,
    runValidators: true,
  });
  await logActivity(req, { action: "Settings updated", description: "Website settings changed" });
  res.json({ success: true, settings });
});

export const getShippingZones = catchAsync(async (req, res) => {
  const zones = await ShippingZone.find().sort({ state: 1 });
  res.json({ success: true, zones });
});

export const upsertShippingZone = catchAsync(async (req, res) => {
  const { state, fee, estimatedDays, active } = req.body;
  const zone = await ShippingZone.findOneAndUpdate(
    { state },
    { fee, estimatedDays, active },
    { new: true, upsert: true, runValidators: true }
  );
  await logActivity(req, { action: "Shipping zone updated", description: `${state} - ₦${fee}` });
  res.json({ success: true, zone });
});

export const deleteShippingZone = catchAsync(async (req, res) => {
  await ShippingZone.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Shipping zone deleted." });
});
