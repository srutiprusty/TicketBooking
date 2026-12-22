import mongoose from "mongoose";
import Event from "../models/EventModel.js";
import Booking from "../models/BookingModel.js";

export const bookEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { tickets } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        success: false,
        message: "Tickets must be a positive whole number.",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (tickets > 5) {
      return res.status(400).json({
        success: false,
        message: "Cannot book tickets more than 5",
      });
    }

    let result = await Booking.aggregate([
      {
        $match: {
          user: req.user._id,
          event: event._id,
          status: "confirmed",
        },
      },
      {
        $group: {
          _id: null,
          totalTickets: { $sum: "$tickets" },
        },
      },
    ]);

    const count = result[0]?.totalTickets || 0;

    if (tickets + count > 5) {
      return res.status(400).json({
        success: false,
        message: "You can book a maximum of 5 tickets per event",
      });
    }

    if (event.eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot book tickets for a past event.",
      });
    }

    // Atomically decrease available tickets.
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: id,
        eventDate: { $gt: new Date() },
        availableTickets: { $gte: tickets },
      },
      {
        $inc: { availableTickets: -tickets },
      },
      { returnDocument: "after" },
    );

    if (!updatedEvent) {
      return res.status(400).json({
        success: false,
        message: "Not enough tickets available.",
      });
    }

    try {
      const booking = await Booking.create({
        user: req.user._id,
        event: updatedEvent._id,
        tickets,
        totalPrice: updatedEvent.ticketPrice * tickets,
        status: "confirmed",
      });

      return res.status(201).json({
        success: true,
        message: "Tickets booked successfully.",
        data: { booking },
      });
    } catch (error) {
      // Restore seats if booking creation fails.
      await Event.findByIdAndUpdate(id, {
        $inc: { availableTickets: tickets },
      });

      throw error;
    }
  } catch (error) {
    console.error("Book Event Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while booking tickets.",
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
    })
      .populate("event", "title eventCode venue eventDate ticketPrice")
      .sort({ bookingDate: -1 });

    return res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    console.error("user bookings eror:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching userbookings.",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this booking.",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled.",
      });
    }

    const event = await Event.findById(booking.event);

    if (event.eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel booking after the event has started.",
      });
    }

    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: id, status: "confirmed" },
      { $set: { status: "cancelled" } },
      { returnDocument: "after" },
    );

    if (!updatedBooking) {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled.",
      });
    }

    await Event.findByIdAndUpdate(booking.event, {
      $inc: { availableTickets: booking.tickets },
    });

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
      data: { booking: updatedBooking },
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling booking.",
    });
  }
};
