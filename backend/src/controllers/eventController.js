import Event from "../models/EventModel.js";
import mongoose from "mongoose";
import upload from "../services/uploadToCloud.js";
import User from "../models/UserModel.js";
import Booking from "../models/BookingModel.js";

export const createEvent = async (req, res) => {
  let images = [];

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
    const parsedTicketPrice = Number(ticketPrice);
    const parsedTotalTickets = Number(totalTickets);
    // Validate event date
    if (isNaN(Date.parse(eventDate))) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date.",
      });
    }

    // Validate ticket price
    if (!Number.isFinite(parsedTicketPrice) || parsedTicketPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Ticket price cannot be negative.",
      });
    }
    // Validate total tickets
    if (!Number.isInteger(parsedTotalTickets) || parsedTotalTickets < 1) {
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

    // Upload event images to Cloudinary
    if (req.files?.length > 0) {
      for (const file of req.files) {
        const result = await upload(file.buffer);

        images.push({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    }

    // Create event
    const event = await Event.create({
      title,
      description,
      eventCode,
      category,
      venue,
      eventDate,
      ticketPrice: parsedTicketPrice,
      totalTickets: parsedTotalTickets,
      availableTickets: parsedTotalTickets,
      images,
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
    // Remove uploaded images if event creation fails
    if (images.length > 0) {
      await Promise.allSettled(
        images.map((image) => cloudinary.uploader.destroy(image.publicId)),
      );
    }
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

export const searchEvents = async (req, res) => {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } =
      req.query;

    const filter = {};

    // Search by event name
    if (name) {
      filter.title = { $regex: name, $options: "i" };
    }

    // Search by venue
    if (venue) {
      filter.venue = { $regex: venue, $options: "i" };
    }

    // Filter by category
    if (category) {
      filter.category = { $regex: `^${category}$`, $options: "i" };
    }

    // Filter by date range
    if (startDate || endDate) {
      filter.eventDate = {};

      if (startDate) {
        const start = new Date(startDate);

        if (isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date.",
          });
        }

        filter.eventDate.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date.",
          });
        }

        // Include the entire end date
        end.setUTCHours(23, 59, 59, 999);
        filter.eventDate.$lte = end;
      }

      if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date.",
        });
      }
    }

    // Filter by ticket price
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.ticketPrice = {};

      if (minPrice !== undefined) {
        const min = Number(minPrice);

        if (!Number.isFinite(min) || min < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid minimum price.",
          });
        }

        filter.ticketPrice.$gte = min;
      }

      if (maxPrice !== undefined) {
        const max = Number(maxPrice);

        if (!Number.isFinite(max) || max < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid maximum price.",
          });
        }

        filter.ticketPrice.$lte = max;
      }

      if (
        minPrice !== undefined &&
        maxPrice !== undefined &&
        Number(minPrice) > Number(maxPrice)
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum price cannot exceed maximum price.",
        });
      }
    }

    const events = await Event.find(filter).sort({ eventDate: 1 });

    return res.status(200).json({
      success: true,
      data: { events },
    });
  } catch (error) {
    console.error("Search Events Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while searching events.",
    });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (error) {
    console.error("Get Event Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching event.",
    });
  }
};

export const updateEvent = async (req, res) => {
  let uploadedImages = [];

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "venue",
      "eventDate",
      "ticketPrice",
      "totalTickets",
      "availableTickets",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Convert numeric fields because FormData sends strings.
    if (updates.ticketPrice !== undefined) {
      updates.ticketPrice = Number(updates.ticketPrice);

      if (!Number.isFinite(updates.ticketPrice) || updates.ticketPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Ticket price must be a non-negative number.",
        });
      }
    }

    if (updates.totalTickets !== undefined) {
      updates.totalTickets = Number(updates.totalTickets);

      if (!Number.isInteger(updates.totalTickets) || updates.totalTickets < 1) {
        return res.status(400).json({
          success: false,
          message: "Total tickets must be a positive integer.",
        });
      }
    }

    if (updates.availableTickets !== undefined) {
      updates.availableTickets = Number(updates.availableTickets);

      if (
        !Number.isInteger(updates.availableTickets) ||
        updates.availableTickets < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Available tickets must be a non-negative integer.",
        });
      }
    }

    if (updates.eventDate !== undefined) {
      const date = new Date(updates.eventDate);

      if (isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid event date.",
        });
      }

      updates.eventDate = date;
    }

    // Allow image-only updates.
    if (Object.keys(updates).length === 0 && !req.files?.length) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field or image to update.",
      });
    }

    // Keep ticket counts consistent.
    const oldTotal = event.totalTickets;
    const oldAvailable = event.availableTickets;
    const soldTickets = oldTotal - oldAvailable;

    if (updates.totalTickets !== undefined) {
      if (updates.totalTickets < soldTickets) {
        return res.status(400).json({
          success: false,
          message: "Total tickets cannot be less than tickets already sold.",
        });
      }

      if (updates.availableTickets === undefined) {
        updates.availableTickets = updates.totalTickets - soldTickets;
      }
    }

    if (
      updates.availableTickets !== undefined &&
      updates.availableTickets >
        (updates.totalTickets ?? oldTotal) - soldTickets
    ) {
      return res.status(400).json({
        success: false,
        message: "Available tickets cannot exceed the unsold ticket capacity.",
      });
    }

    // Upload new images to Cloudinary.
    if (req.files?.length > 0) {
      for (const file of req.files) {
        const result = await upload(file.buffer);

        uploadedImages.push({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    }

    Object.assign(event, updates);

    // Append new images without removing existing images.
    if (uploadedImages.length > 0) {
      event.images.push(...uploadedImages);
    }

    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event updated successfully.",
      data: { event },
    });
  } catch (error) {
    console.error("Update Event Error:", error.message);

    // Clean up newly uploaded images if updating the event fails.
    if (uploadedImages.length > 0) {
      await Promise.allSettled(
        uploadedImages.map((image) =>
          cloudinary.uploader.destroy(image.publicId),
        ),
      );
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid event details.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating event.",
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    await Event.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Error in Delet Event :", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error on deleting event.",
    });
  }
};

export const addSeats = async (req, res) => {
  try {
    const { id } = req.params;
    const { seats } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({
        success: false,
        message: "Seats must be a positive whole number.",
      });
    }
    //prevent racing while admin requests overwriting on each other's seat additions.
    const event = await Event.findByIdAndUpdate(
      id,
      {
        $inc: {
          totalTickets: seats,
          availableTickets: seats,
        },
      },
      { returnDocument: "after", runValidators: true },
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Seats added successfully.",
      data: { event },
    });
  } catch (error) {
    console.error("Add Seats Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while adding seats.",
    });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const [totalEvents, totalUsers, totalBookings, revenue, recentEvents] =
      await Promise.all([
        Event.countDocuments(),
        User.countDocuments({ role: "user" }),
        Booking.countDocuments(),
        Booking.aggregate([
          { $match: { status: "confirmed" } },
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: "$totalPrice" },
            },
          },
        ]),
        Event.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select("title venue category eventDate"),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalEvents,
          totalUsers,
          totalBookings,
          totalRevenue: revenue[0]?.totalRevenue || 0,
        },
        recentEvents,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
    });
  }
};
