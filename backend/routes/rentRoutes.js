import express from "express";
import {
  registerUser,
  loginUser,
  getAllProperties,
  createProperty,
  getOwnerProperties,
  updatePropertyAvailability,
  deleteProperty,
  createBooking,
  getMyBookings,
  getOwnerBookings,
  updateBookingStatus,
  getAllUsers,
  approveUser,
  getAllBookingsAdmin
} from "../controllers/rentController.js";
import { protect, allowRoles } from "../middlewares/authMiddlware.js";

const router = express.Router();

// Auth
router.post("/auth/register", registerUser);
router.post("/auth/login", loginUser);

// Properties
router.get("/properties", getAllProperties);
router.post("/properties", protect, allowRoles("owner", "admin"), createProperty);
router.get("/owner/properties", protect, allowRoles("owner", "admin"), getOwnerProperties);
router.patch("/properties/:id/availability", protect, allowRoles("owner", "admin"), updatePropertyAvailability);
router.delete("/properties/:id", protect, allowRoles("owner", "admin"), deleteProperty);

// Bookings
router.post("/bookings", protect, createBooking);
router.get("/bookings/my", protect, getMyBookings);
router.get("/owner/bookings", protect, allowRoles("owner", "admin"), getOwnerBookings);
router.patch("/bookings/:id/status", protect, allowRoles("owner", "admin"), updateBookingStatus);

// Admin
router.get("/admin/users", protect, allowRoles("admin"), getAllUsers);
router.patch("/admin/users/:id/approve", protect, allowRoles("admin"), approveUser);
router.get("/admin/bookings", protect, allowRoles("admin"), getAllBookingsAdmin);

export default router;
