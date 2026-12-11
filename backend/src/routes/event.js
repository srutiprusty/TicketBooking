import express from "express";
import {
  createEvent,
  getUpcomingEvents,
} from "../controllers/eventController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const eventRouter = express.Router();

eventRouter.post("/", protect, adminOnly, createEvent);
eventRouter.get("/", getUpcomingEvents);

export default eventRouter;
