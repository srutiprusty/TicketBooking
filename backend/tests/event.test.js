import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import User from "../src/models/UserModel.js";
import { generateAuthToken } from "../src/services/generateToken.js";

let mongoServer;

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

let adminToken;
let userToken;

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

describe("POST /api/events", () => {
  // Test 1: Admin can create an event
  it("should create an event successfully when requested by admin", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.event.title).toBe(validEvent.title);
    expect(response.body.data.event.eventCode).toBe(validEvent.eventCode);
    expect(response.body.data.event.totalTickets).toBe(100);
    expect(response.body.data.event.availableTickets).toBe(100);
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
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        eventDate: "invalid-date",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 6: Negative ticket price
  it("should return 400 if ticket price is negative", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        ticketPrice: -100,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 7: Duplicate event code
  it("should return 409 if event code already exists", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });
});
