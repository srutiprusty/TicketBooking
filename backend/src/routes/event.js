import express from "express";
import { createEvent } from "../controllers/eventController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const eventRouter = express.Router();

eventRouter.post("/", protect, adminOnly, createEvent);

export default eventRouter;
