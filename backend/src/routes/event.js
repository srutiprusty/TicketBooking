import express from "express";
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
} from "../controllers/eventController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const eventRouter = express.Router();

eventRouter.post("/", protect, adminOnly, createEvent);
eventRouter.get("/search", searchEvents);
eventRouter.get("/", getUpcomingEvents);

export default eventRouter;
