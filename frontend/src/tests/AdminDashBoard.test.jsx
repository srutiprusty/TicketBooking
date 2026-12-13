import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import AdminDashboard from "../pages/admin/AdminDashBoard";
import api from "../services/api";
import { MemoryRouter } from "react-router-dom";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("AdminDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    api.get.mockResolvedValue({
      data: {
        data: {
          stats: {
            totalEvents: 3,
            totalUsers: 10,
            totalBookings: 5,
            totalRevenue: 2500,
          },
          recentEvents: [
            { _id: "1", title: "Tech Conference" },
            { _id: "2", title: "Music Festival" },
            { _id: "3", title: "Web Workshop" },
          ],
        },
      },
    });
  });

  it("should render the admin dashboard heading", async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    // Wait until loading is complete
    await waitFor(() => {
      expect(
        screen.queryByText("Loading dashboard..."),
      ).not.toBeInTheDocument();
    });

    expect(
      screen.getByRole("heading", {
        name: /admin dashboard/i,
      }),
    ).toBeInTheDocument();
  });

  it("should fetch events from the API", async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/events/dashboard-stats");
    });
  });

  it("should display the total events count", async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    expect(await screen.findByText("3")).toBeInTheDocument();
    expect(screen.getByText(/total events/i)).toBeInTheDocument();
  });

  it("should display recent events", async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(screen.getByText("Web Workshop")).toBeInTheDocument();
  });

  it("should display an error when fetching events fails", async () => {
    api.get.mockRejectedValueOnce(new Error("Network error"));

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(/failed to fetch dashboard data/i),
    ).toBeInTheDocument();
  });

  it("should display zero events when the API returns an empty list", async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: {
          stats: {
            totalEvents: 0,
            totalUsers: 0,
            totalBookings: 0,
            totalRevenue: 0,
          },
          recentEvents: [],
        },
      },
    });
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    await screen.findByText("No events found");

    expect(screen.getAllByText("0")).toHaveLength(3);
    expect(screen.getByText(/no events found/i)).toBeInTheDocument();
  });
});
