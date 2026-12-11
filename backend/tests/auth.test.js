import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";

let mongoServer;

const validUser = {
  name: "Sruti",
  email: "sruti@example.com",
  password: "12345678",
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await mongoose.connection.dropDatabase();
});

describe("POST /api/auth/register", () => {
  // Test 1: Successful registration
  it("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("User registered successfully");
    expect(response.body.data.user.name).toBe(validUser.name);
    expect(response.body.data.user.email).toBe(validUser.email);
  });

  // Test 2: Required fields
  it("should return 400 if required fields are missing", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Sruti",
      email: "sruti@example.com",
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 3: Invalid email
  it("should return 400 for an invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        email: "invalid-email",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 4: Short password
  it("should return 400 if password is shorter than 8 characters", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...validUser,
        password: "12345",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 5: Duplicate email
  it("should return 409 if email is already registered", async () => {
    await request(app).post("/api/auth/register").send(validUser);

    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });

  // Test 6: Password security
  it("should not return the password in the response", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(validUser);

    expect(response.statusCode).toBe(201);
    expect(response.body.data.user).not.toHaveProperty("password");
  });

  // Test 7: Password should be stored as a hash
  it("should not store the password as plain text", async () => {
    await request(app).post("/api/auth/register").send(validUser);

    const savedUser = await mongoose.connection
      .collection("users")
      .findOne({ email: validUser.email });

    expect(savedUser).not.toBeNull();
    expect(savedUser.password).not.toBe(validUser.password);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(validUser);
  });

  it("should login successfully with valid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: validUser.email,
      password: validUser.password,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Login successful");
    expect(response.body.data.token).toBeDefined();
    expect(response.body.data.user.email).toBe(validUser.email);
  });

  it("should return 400 if email or password is missing", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should return 401 for an unregistered email", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "unknown@example.com",
      password: validUser.password,
    });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should return 401 for an incorrect password", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: validUser.email,
      password: "wrongpassword",
    });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should not return the password in the response", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: validUser.email,
      password: validUser.password,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.user).not.toHaveProperty("password");
  });
});
