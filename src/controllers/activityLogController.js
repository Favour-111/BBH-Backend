import ActivityLog from "../models/ActivityLog.js";
import { catchAsync } from "../utils/catchAsync.js";

export const getActivityLogs = catchAsync(async (req, res) => {
  const { search, action, page = 1, limit = 25 } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { userName: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }
  if (action && action !== "all") query.action = action;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [logs, total] = await Promise.all([
    ActivityLog.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    ActivityLog.countDocuments(query),
  ]);
  res.json({ success: true, logs, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
});
