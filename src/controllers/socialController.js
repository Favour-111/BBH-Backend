import SocialAccount from "../models/SocialAccount.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";

export const getSocialAccounts = catchAsync(async (req, res) => {
  const query = req.query.admin ? {} : { status: "active" };
  const accounts = await SocialAccount.find(query).sort({ type: -1, platform: 1 });
  res.json({ success: true, accounts });
});

export const createSocialAccount = catchAsync(async (req, res) => {
  const account = await SocialAccount.create(req.body);
  await logActivity(req, { action: "Social account added", description: `Added ${account.platform} (${account.type})` });
  res.status(201).json({ success: true, account });
});

export const updateSocialAccount = catchAsync(async (req, res) => {
  const account = await SocialAccount.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!account) throw new ApiError(404, "Social account not found.");
  await logActivity(req, { action: "Social account updated", description: `Updated ${account.platform} (${account.type})` });
  res.json({ success: true, account });
});

export const deleteSocialAccount = catchAsync(async (req, res) => {
  const account = await SocialAccount.findByIdAndDelete(req.params.id);
  if (!account) throw new ApiError(404, "Social account not found.");
  await logActivity(req, { action: "Social account deleted", description: `Deleted ${account.platform} (${account.type})` });
  res.json({ success: true, message: "Social account deleted." });
});
