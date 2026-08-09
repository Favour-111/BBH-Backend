import Booking from "../models/Booking.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { createNotification } from "../utils/notify.js";
import { logActivity } from "../utils/logActivity.js";

export const createBooking = catchAsync(async (req, res) => {
  const booking = await Booking.create(req.body);
  await createNotification({
    type: "new-booking",
    title: "New makeup booking request",
    message: `${booking.name} requested ${booking.service.replace(/-/g, " ")}.`,
    link: `/admin/bookings/${booking._id}`,
  });
  res.status(201).json({ success: true, booking, message: "Booking request received! We'll be in touch shortly." });
});

export const getBookings = catchAsync(async (req, res) => {
  const { status } = req.query;
  const query = status && status !== "all" ? { status } : {};
  const bookings = await Booking.find(query).sort({ createdAt: -1 });
  res.json({ success: true, bookings });
});

export const updateBooking = catchAsync(async (req, res) => {
  const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!booking) throw new ApiError(404, "Booking not found.");
  await logActivity(req, { action: "Booking updated", description: `${booking.name} - ${booking.status}` });
  res.json({ success: true, booking });
});

export const deleteBooking = catchAsync(async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) throw new ApiError(404, "Booking not found.");
  res.json({ success: true, message: "Booking deleted." });
});
