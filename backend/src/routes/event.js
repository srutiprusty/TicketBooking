import express from "express";
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getEventById,
} from "../controllers/eventController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const eventRouter = express.Router();

eventRouter.post("/", protect, adminOnly, createEvent);
eventRouter.get("/search", searchEvents);
eventRouter.get("/", getUpcomingEvents);
eventRouter.get("/:id", getEventById);
export default eventRouter;
