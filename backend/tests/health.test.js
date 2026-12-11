import request from "supertest";
import app from "../src/app.js";

describe("GET /api/health", () => {
  it("should return 200 and API status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Event Ticket Booking API is running");
  });
});
