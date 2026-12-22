import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import User from "../src/models/UserModel.js";
import { generateAuthToken } from "../src/services/generateToken.js";
import Event from "../src/models/EventModel.js";
import Booking from "../src/models/BookingModel.js";
import { jest } from "@jest/globals";

const validEventImage = {
  url: "https://res.cloudinary.com/demo/image/upload/test-event.jpg",
  publicId: "events/test-event",
};

const mockUpload = jest.fn().mockResolvedValue({
  secure_url: validEventImage.url,
  public_id: validEventImage.publicId,
});

jest.unstable_mockModule("../src/services/uploadToCloud.js", () => ({
  default: mockUpload,
}));

const { default: app } = await import("../src/app.js");

let mongoServer;
let adminToken;
let userToken;

const validEvent = {
  title: "Tech Conference 2027",
  description: "A technology conference for developers.",
  eventCode: "TECH2027",
  category: "Technology",
  venue: "Bengaluru Convention Centre",
  eventDate: "2027-01-15T10:00:00.000Z",
  ticketPrice: 500,
  totalTickets: 100,
};

const createTestEvent = (overrides = {}) => {
  return Event.create({
    ...validEvent,
    images: [validEventImage],
    ...overrides,
  });
};

const createEventRequest = (token, overrides = {}) => {
  const eventData = {
    ...validEvent,
    ...overrides,
  };

  const req = request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${token}`);

  Object.entries(eventData).forEach(([key, value]) => {
    req.field(key, String(value));
  });

  req.attach("image", Buffer.from("fake image content"), {
    filename: "event.jpg",
    contentType: "image/jpeg",
  });

  return req;
};

beforeAll(async () => {
  process.env.JWT_SECRET = "test_secret_key";

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  mockUpload.mockClear();

  await mongoose.connection.dropDatabase();

  const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "hashedpassword123",
    role: "admin",
  });

  const user = await User.create({
    name: "Normal User",
    email: "user@example.com",
    password: "hashedpassword123",
    role: "user",
  });

  adminToken = generateAuthToken(admin);
  userToken = generateAuthToken(user);
});

/* Create event by admin */

describe("POST /api/events", () => {
  // Test 0: Multiple image upload

  it("should create an event with multiple images", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", validEvent.title)
      .field("description", validEvent.description)
      .field("eventCode", "MULTI2027")
      .field("category", validEvent.category)
      .field("venue", validEvent.venue)
      .field("eventDate", validEvent.eventDate)
      .field("ticketPrice", String(validEvent.ticketPrice))
      .field("totalTickets", String(validEvent.totalTickets))
      .attach("image", Buffer.from("image one"), {
        filename: "image1.jpg",
        contentType: "image/jpeg",
      })
      .attach("image", Buffer.from("image two"), {
        filename: "image2.jpg",
        contentType: "image/jpeg",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.images).toHaveLength(2);
    expect(mockUpload).toHaveBeenCalledTimes(2);

    const event = await Event.findOne({ eventCode: "MULTI2027" });

    expect(event).not.toBeNull();
    expect(event.images).toHaveLength(2);
  });

  // Test 1: Admin can create an event

  it("should create an event successfully when requested by admin", async () => {
    const response = await createEventRequest(adminToken);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    const event = response.body.data.event;

    expect(event.title).toBe(validEvent.title);
    expect(event.eventCode).toBe(validEvent.eventCode);
    expect(event.totalTickets).toBe(100);
    expect(event.availableTickets).toBe(100);

    expect(event.images).toHaveLength(1);
    expect(event.images[0].url).toBe(validEventImage.url);
    expect(event.images[0].publicId).toBe(validEventImage.publicId);

    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  // Test 2: Authentication required

  it("should return 401 if token is missing", async () => {
    const response = await request(app).post("/api/events").send(validEvent);

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // Test 3: Only admins can create events

  it("should return 403 if a normal user tries to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(403);
    expect(response.body.success).toBe(false);
  });

  // Test 4: Required fields validation

  it("should return 400 if required fields are missing", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Tech Conference",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 5: Invalid event date

  it("should return 400 for an invalid event date", async () => {
    const response = await createEventRequest(adminToken, {
      eventDate: "invalid-date",
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 6: Negative ticket price

  it("should return 400 if ticket price is negative", async () => {
    const response = await createEventRequest(adminToken, {
      ticketPrice: -100,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 7: Duplicate event code

  it("should return 409 if event code already exists", async () => {
    await createEventRequest(adminToken);

    const response = await createEventRequest(adminToken);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });
});

/* Get all upcoming event details */

describe("GET /api/events", () => {
  it("should return all upcoming events", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "FUTURE2027",
      createdBy: admin._id,
    });

    await createTestEvent({
      title: "Another Tech Event",
      eventCode: "FUTURE2028",
      eventDate: "2027-02-15T10:00:00.000Z",
      createdBy: admin._id,
    });

    const response = await request(app).get("/api/events");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.events).toHaveLength(2);
  });

  it("should not return past events", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "PAST2025",
      eventDate: "2025-01-15T10:00:00.000Z",
      createdBy: admin._id,
    });

    await createTestEvent({
      eventCode: "FUTURE2027",
      createdBy: admin._id,
    });

    const response = await request(app).get("/api/events");

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].eventCode).toBe("FUTURE2027");
  });

  it("should return an empty array when no upcoming events exist", async () => {
    const response = await request(app).get("/api/events");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.events).toEqual([]);
  });
});

/* Admin dashboard statistics */

describe("GET /api/events/dashboard-stats", () => {
  it("should return dashboard statistics for admin", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });
    const user = await User.findOne({ email: "user@example.com" });

    const event = await createTestEvent({
      createdBy: admin._id,
    });

    await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    });

    await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 1,
      totalPrice: 500,
      status: "cancelled",
    });

    const response = await request(app)
      .get("/api/events/dashboard-stats")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data.stats).toEqual({
      totalEvents: 1,
      totalUsers: 1,
      totalBookings: 2,
      totalRevenue: 1000,
    });

    expect(response.body.data.recentEvents).toHaveLength(1);
    expect(response.body.data.recentEvents[0].title).toBe(validEvent.title);
  });

  it("should return 401 if token is missing", async () => {
    const response = await request(app).get("/api/events/dashboard-stats");

    expect(response.statusCode).toBe(401);
  });

  it("should return 403 if a normal user accesses dashboard statistics", async () => {
    const response = await request(app)
      .get("/api/events/dashboard-stats")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(403);
  });

  it("should return zero statistics when no events or bookings exist", async () => {
    const response = await request(app)
      .get("/api/events/dashboard-stats")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data.stats).toEqual({
      totalEvents: 0,
      totalUsers: 1,
      totalBookings: 0,
      totalRevenue: 0,
    });

    expect(response.body.data.recentEvents).toEqual([]);
  });
});

/* Search events */

describe("GET /api/events/search", () => {
  it("should search events by name", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      title: "React Developer Conference",
      eventCode: "REACT2027",
      createdBy: admin._id,
    });

    await createTestEvent({
      title: "JavaScript Workshop",
      eventCode: "JS2027",
      createdBy: admin._id,
    });

    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "react" });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].title).toBe(
      "React Developer Conference",
    );
  });

  it("should search events by venue", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "VENUE2027",
      venue: "Bengaluru Tech Park",
      createdBy: admin._id,
    });

    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "Bengaluru" });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
  });

  it("should filter events by category", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "TECH2027",
      category: "Technology",
      createdBy: admin._id,
    });

    await createTestEvent({
      eventCode: "MUSIC2027",
      category: "Music",
      createdBy: admin._id,
    });

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "Technology" });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].category).toBe("Technology");
  });

  it("should filter events by date range", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "DATE2027A",
      eventDate: "2027-01-15T10:00:00.000Z",
      createdBy: admin._id,
    });

    await createTestEvent({
      eventCode: "DATE2027B",
      eventDate: "2027-03-15T10:00:00.000Z",
      createdBy: admin._id,
    });

    const response = await request(app).get("/api/events/search").query({
      startDate: "2027-01-01",
      endDate: "2027-01-31",
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].eventCode).toBe("DATE2027A");
  });

  it("should filter events by price range", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "PRICE2027A",
      ticketPrice: 300,
      createdBy: admin._id,
    });

    await createTestEvent({
      eventCode: "PRICE2027B",
      ticketPrice: 800,
      createdBy: admin._id,
    });

    const response = await request(app).get("/api/events/search").query({
      minPrice: 200,
      maxPrice: 500,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].ticketPrice).toBe(300);
  });

  it("should support multiple search filters together", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    await createTestEvent({
      eventCode: "COMBINED2027",
      title: "React Technology Conference",
      category: "Technology",
      ticketPrice: 300,
      createdBy: admin._id,
    });

    const response = await request(app).get("/api/events/search").query({
      name: "React",
      category: "Technology",
      minPrice: 200,
      maxPrice: 500,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
  });
});

/* Get event details by ID */

describe("GET /api/events/:id", () => {
  it("should return event details for a valid event ID", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    const event = await createTestEvent({
      createdBy: admin._id,
    });

    const response = await request(app).get(`/api/events/${event._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.title).toBe(validEvent.title);
    expect(response.body.data.event.eventCode).toBe(validEvent.eventCode);
  });

  it("should return 400 for an invalid event ID", async () => {
    const response = await request(app).get("/api/events/invalid-id");

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should return 404 if event does not exist", async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app).get(`/api/events/${nonExistingId}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });
});

/* Update event */

/* Update event */

describe("PUT /api/events/:id", () => {
  let event;

  beforeEach(async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    event = await createTestEvent({
      createdBy: admin._id,
    });
  });

  // Test 1: Update event details and upload an image

  it("should update an event and append a new image successfully", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Updated Tech Conference")
      .field("ticketPrice", "700")
      .attach("image", Buffer.from("new image content"), {
        filename: "new-event.jpg",
        contentType: "image/jpeg",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const updatedEvent = response.body.data.event;

    expect(updatedEvent.title).toBe("Updated Tech Conference");
    expect(updatedEvent.ticketPrice).toBe(700);
    expect(updatedEvent.images).toHaveLength(2);

    expect(updatedEvent.images[1].url).toBe(validEventImage.url);
    expect(updatedEvent.images[1].publicId).toBe(validEventImage.publicId);

    expect(mockUpload).toHaveBeenCalledTimes(1);

    const savedEvent = await Event.findById(event._id);
    expect(savedEvent.images).toHaveLength(2);
  });

  // Test 2: Update event with images only

  it("should allow updating an event with images only", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.from("new image content"), {
        filename: "poster.jpg",
        contentType: "image/jpeg",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.images).toHaveLength(2);
    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  // Test 3: Multiple image upload

  it("should upload multiple images while updating an event", async () => {
    mockUpload
      .mockResolvedValueOnce({
        secure_url: "https://res.cloudinary.com/demo/image1.jpg",
        public_id: "events/image1",
      })
      .mockResolvedValueOnce({
        secure_url: "https://res.cloudinary.com/demo/image2.jpg",
        public_id: "events/image2",
      });

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.from("image one"), {
        filename: "image1.jpg",
        contentType: "image/jpeg",
      })
      .attach("image", Buffer.from("image two"), {
        filename: "image2.jpg",
        contentType: "image/jpeg",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.images).toHaveLength(3);
    expect(mockUpload).toHaveBeenCalledTimes(2);

    const savedEvent = await Event.findById(event._id);
    expect(savedEvent.images).toHaveLength(3);
  });

  // Test 4: Cloudinary upload failure

  it("should return 500 if image upload fails during update", async () => {
    mockUpload.mockRejectedValueOnce(new Error("Cloudinary upload failed"));

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.from("invalid upload"), {
        filename: "failed.jpg",
        contentType: "image/jpeg",
      });

    expect(response.statusCode).toBe(500);
    expect(response.body.success).toBe(false);

    const savedEvent = await Event.findById(event._id);
    expect(savedEvent.images).toHaveLength(1);
  });

  // Test 5: Normal event update without images

  it("should update an event successfully when requested by admin", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Updated Tech Conference",
        ticketPrice: 700,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.title).toBe("Updated Tech Conference");
    expect(response.body.data.event.ticketPrice).toBe(700);
  });

  // Test 6: Authentication required

  it("should return 401 if token is missing", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .send({ title: "Updated Event" });

    expect(response.statusCode).toBe(401);
  });

  // Test 7: Only admins can update events

  it("should return 403 if a normal user tries to update an event", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ title: "Updated Event" });

    expect(response.statusCode).toBe(403);
  });

  // Test 8: Invalid event ID

  it("should return 400 for an invalid event ID", async () => {
    const response = await request(app)
      .put("/api/events/invalid-id")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Updated Event" });

    expect(response.statusCode).toBe(400);
  });

  // Test 9: Event not found

  it("should return 404 if event does not exist", async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .put(`/api/events/${nonExistingId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Updated Event" });

    expect(response.statusCode).toBe(404);
  });

  // Test 10: Invalid ticket price

  it("should return 400 for an invalid ticket price", async () => {
    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ticketPrice: -100 });

    expect(response.statusCode).toBe(400);
  });
});

/* Delete event */

describe("DELETE /api/events/:id", () => {
  let event;

  beforeEach(async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    event = await createTestEvent({
      createdBy: admin._id,
    });
  });

  it("should delete an event successfully when requested by admin", async () => {
    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(await Event.findById(event._id)).toBeNull();
  });

  it("should return 401 if token is missing", async () => {
    const response = await request(app).delete(`/api/events/${event._id}`);

    expect(response.statusCode).toBe(401);
  });

  it("should return 403 if a normal user tries to delete an event", async () => {
    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(403);
  });

  it("should return 400 for an invalid event ID", async () => {
    const response = await request(app)
      .delete("/api/events/invalid-id")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(400);
  });

  it("should return 404 if event does not exist", async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .delete(`/api/events/${nonExistingId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(404);
  });
});

/* Book ticket */

describe("POST /api/events/:id/book", () => {
  let event;

  beforeEach(async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    event = await createTestEvent({
      eventDate: new Date(Date.now() + 86400000),
      availableTickets: 10,
      totalTickets: 10,
      createdBy: admin._id,
    });
  });

  it("should book tickets successfully", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.booking.tickets).toBe(2);
    expect(response.body.data.booking.totalPrice).toBe(event.ticketPrice * 2);
    expect(response.body.data.booking.status).toBe("confirmed");

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableTickets).toBe(8);
  });

  it("should return 401 if token is missing", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(401);
  });

  it("should return 400 for an invalid event ID", async () => {
    const response = await request(app)
      .post("/api/events/invalid-id/book")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(400);
  });

  it("should return 404 if the event does not exist", async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/events/${nonExistingId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(404);
  });

  it.each([0, -1, 1.5, "2"])(
    "should reject invalid ticket count: %s",
    async (tickets) => {
      const response = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets });

      expect(response.statusCode).toBe(400);

      const unchangedEvent = await Event.findById(event._id);
      expect(unchangedEvent.availableTickets).toBe(10);
    },
  );

  it("should reject booking more tickets than available", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 11 });

    expect(response.statusCode).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.availableTickets).toBe(10);
  });

  it("should reject booking if count more than 5 tickets across all bookings", async () => {
    const response1 = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 });

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.statusCode).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.availableTickets).toBe(7);
  });

  it("should reject booking a past event", async () => {
    event.eventDate = new Date(Date.now() - 86400000);
    await event.save();

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.availableTickets).toBe(10);
  });
});

/* Add seats */

describe("POST /api/events/:id/add-seats", () => {
  let event;

  beforeEach(async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    event = await createTestEvent({
      eventDate: new Date(Date.now() + 86400000),
      totalTickets: 100,
      availableTickets: 80,
      createdBy: admin._id,
    });
  });

  it("should add seats successfully when requested by admin", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.totalTickets).toBe(150);
    expect(response.body.data.event.availableTickets).toBe(130);
  });

  it("should return 401 if token is missing", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(401);
  });

  it("should return 403 if a normal user tries to add seats", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(403);
  });

  it("should return 400 for an invalid event ID", async () => {
    const response = await request(app)
      .post("/api/events/invalid-id/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(400);
  });

  it("should return 404 if event does not exist", async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/events/${nonExistingId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(404);
  });

  it.each([0, -1, 1.5, "50"])(
    "should reject invalid seat count: %s",
    async (seats) => {
      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats });

      expect(response.statusCode).toBe(400);

      const unchangedEvent = await Event.findById(event._id);
      expect(unchangedEvent.totalTickets).toBe(100);
      expect(unchangedEvent.availableTickets).toBe(80);
    },
  );
});

/* Get my bookings */

describe("GET /api/bookings/me", () => {
  let user;
  let admin;
  let event;

  beforeEach(async () => {
    user = await User.findOne({ email: "user@example.com" });
    admin = await User.findOne({ email: "admin@example.com" });

    event = await createTestEvent({
      eventDate: new Date(Date.now() + 86400000),
      availableTickets: 10,
      totalTickets: 10,
      createdBy: admin._id,
    });

    await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      totalPrice: event.ticketPrice * 2,
      status: "confirmed",
    });

    await Booking.create({
      user: admin._id,
      event: event._id,
      tickets: 3,
      totalPrice: event.ticketPrice * 3,
      status: "confirmed",
    });
  });

  it("should return only the logged-in user's bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.bookings).toHaveLength(1);
    expect(response.body.data.bookings[0].tickets).toBe(2);
    expect(response.body.data.bookings[0].status).toBe("confirmed");
  });

  it("should return 401 if token is missing", async () => {
    const response = await request(app).get("/api/bookings/me");

    expect(response.statusCode).toBe(401);
  });

  it("should return an empty array if the user has no bookings", async () => {
    await Booking.deleteMany({ user: admin._id });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.bookings).toHaveLength(0);
  });
});

/* Cancel booking */

describe("POST /api/bookings/:id/cancel", () => {
  let user;
  let admin;
  let event;
  let booking;

  beforeEach(async () => {
    user = await User.findOne({ email: "user@example.com" });
    admin = await User.findOne({ email: "admin@example.com" });

    event = await createTestEvent({
      eventDate: new Date(Date.now() + 86400000),
      totalTickets: 10,
      availableTickets: 8,
      createdBy: admin._id,
    });

    booking = await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      totalPrice: event.ticketPrice * 2,
      status: "confirmed",
    });
  });

  it("should cancel booking and restore available seats", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.booking.status).toBe("cancelled");

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableTickets).toBe(10);
  });

  it("should return 401 if token is missing", async () => {
    const response = await request(app).post(
      `/api/bookings/${booking._id}/cancel`,
    );

    expect(response.statusCode).toBe(401);
  });

  it("should return 400 for an invalid booking ID", async () => {
    const response = await request(app)
      .post("/api/bookings/invalid-id/cancel")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(400);
  });

  it("should return 404 if booking does not exist", async () => {
    const response = await request(app)
      .post("/api/bookings/507f1f77bcf86cd799439011/cancel")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(404);
  });

  it("should return 403 if another user tries to cancel the booking", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(403);
  });

  it("should not allow cancelling an already cancelled booking", async () => {
    booking.status = "cancelled";
    await booking.save();

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(400);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableTickets).toBe(8);
  });

  it("should not allow cancellation after the event has started", async () => {
    event.eventDate = new Date(Date.now() - 86400000);
    await event.save();

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(400);

    const updatedBooking = await Booking.findById(booking._id);
    const updatedEvent = await Event.findById(event._id);

    expect(updatedBooking.status).toBe("confirmed");
    expect(updatedEvent.availableTickets).toBe(8);
  });
});
