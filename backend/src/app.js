import express from "express";
import authRouter from "./routes/auth.js";
import eventRouter from "./routes/event.js";
import bookingRouter from "./routes/bookings.js";

const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/bookings", bookingRouter);

export default app;
