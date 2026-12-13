import express from "express";
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
  getDashboardStats,
} from "../controllers/eventController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { bookEvent } from "../controllers/bookingController.js";
import upload from "../middleware/uploadMiddleware.js";

const eventRouter = express.Router();

eventRouter.get("/dashboard-stats", protect, adminOnly, getDashboardStats);
eventRouter.post(
  "/",
  protect,
  adminOnly,
  upload.array("image", 3),
  createEvent,
);
eventRouter.get("/search", searchEvents);
eventRouter.get("/", getUpcomingEvents);
eventRouter.get("/:id", getEventById);

eventRouter.put(
  "/:id",
  protect,
  adminOnly,
  upload.array("image", 3),
  updateEvent,
);
eventRouter.delete("/:id", protect, adminOnly, deleteEvent);
eventRouter.post("/:id/add-seats", protect, adminOnly, addSeats);
eventRouter.post("/:id/book", protect, bookEvent);
export default eventRouter;
