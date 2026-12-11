import Event from "../models/EventModel.js";

export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      eventCode,
      category,
      venue,
      eventDate,
      ticketPrice,
      totalTickets,
    } = req.body;

    // Check required fields
    if (
      !title ||
      !description ||
      !eventCode ||
      !category ||
      !venue ||
      !eventDate ||
      ticketPrice === undefined ||
      totalTickets === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide all required event fields.",
      });
    }

    // Validate event date
    if (isNaN(Date.parse(eventDate))) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date.",
      });
    }

    // Validate ticket price
    if (typeof ticketPrice !== "number" || ticketPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Ticket price cannot be negative.",
      });
    }

    // Validate total tickets
    if (!Number.isInteger(totalTickets) || totalTickets < 1) {
      return res.status(400).json({
        success: false,
        message: "Total tickets must be a positive integer.",
      });
    }

    // Check duplicate event code
    const existingEvent = await Event.findOne({
      eventCode: eventCode.trim().toUpperCase(),
    });

    if (existingEvent) {
      return res.status(409).json({
        success: false,
        message: "Event code already exists.",
      });
    }

    // Create event
    const event = await Event.create({
      title,
      description,
      eventCode,
      category,
      venue,
      eventDate,
      ticketPrice,
      totalTickets,
      availableTickets: totalTickets,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully.",
      data: {
        event,
      },
    });
  } catch (error) {
    console.error("Create Event Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Event code already exists.",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid event details.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating event.",
    });
  }
};

export const getUpcomingEvents = async (req, res) => {
  try {
    const events = await Event.find({
      eventDate: { $gte: new Date() },
    }).sort({ eventDate: 1 });

    return res.status(200).json({
      success: true,
      data: { events },
    });
  } catch (error) {
    console.error("Get Events Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching events.",
    });
  }
};
