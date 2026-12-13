import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import Events from "../pages/user/Events";
import api from "../services/api";
import EventDetails from "../pages/user/EventDetails";
import MyBookings from "../pages/user/MyBookings";
import UserLayout from "../pages/user/UserLayout";
vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

// Multiple events for the Events listing page
const mockEvents = [
  {
    _id: "1",
    eventCode: "EVT001",
    title: "React Workshop",
    description: "Learn React",
    venue: "Bengaluru",
    category: "workshop",
    eventDate: "2027-01-15T10:00:00.000Z",
    ticketPrice: 500,
    totalTickets: 50,
    availableTickets: 50,
    images: [],
  },
  {
    _id: "2",
    eventCode: "EVT002",
    title: "Music Concert",
    description: "Live music event",
    venue: "Mumbai",
    category: "concert",
    eventDate: "2027-02-10T18:00:00.000Z",
    ticketPrice: 1000,
    totalTickets: 100,
    availableTickets: 100,
    images: [],
  },
];
const renderEvents = () =>
  render(
    <MemoryRouter>
      <Events />
    </MemoryRouter>,
  );
describe("User Events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the events page heading", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    renderEvents();

    expect(
      await screen.findByRole("heading", { name: /explore events/i }),
    ).toBeInTheDocument();
  });

  it("should fetch events from the API", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    renderEvents();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/events");
    });
  });

  it("should display fetched events", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    renderEvents();

    expect(await screen.findByText("React Workshop")).toBeInTheDocument();
    expect(screen.getByText("Music Concert")).toBeInTheDocument();
  });

  it("should display loading state", () => {
    api.get.mockReturnValue(new Promise(() => {}));

    renderEvents();

    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });

  it("should display an error when fetching events fails", async () => {
    api.get.mockRejectedValue({
      response: {
        data: { message: "Failed to fetch events" },
      },
    });

    renderEvents();

    expect(
      await screen.findByText(/failed to fetch events/i),
    ).toBeInTheDocument();
  });

  it("should display an empty state when no events are available", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: [] },
    });

    renderEvents();

    expect(await screen.findByText(/no events available/i)).toBeInTheDocument();
  });

  it("should filter events by search text", async () => {
    const user = userEvent.setup();

    api.get.mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    renderEvents();

    await screen.findByText("React Workshop");

    await user.type(screen.getByPlaceholderText(/search events/i), "React");

    expect(screen.getByText("React Workshop")).toBeInTheDocument();
    expect(screen.queryByText("Music Concert")).not.toBeInTheDocument();
  });

  it("should filter events by category", async () => {
    const user = userEvent.setup();

    api.get.mockResolvedValue({
      data: { success: true, data: mockEvents },
    });

    renderEvents();

    await screen.findByText("React Workshop");

    await user.selectOptions(
      screen.getByRole("combobox", { name: /category/i }),
      "concert",
    );

    expect(screen.getByText("Music Concert")).toBeInTheDocument();
    expect(screen.queryByText("React Workshop")).not.toBeInTheDocument();
  });
});

// Single event for Event Details and booking tests
const mockEvent = {
  _id: "123",
  eventCode: "EVT001",
  title: "React Workshop",
  description: "Learn React",
  venue: "Bengaluru",
  category: "workshop",
  eventDate: "2027-01-15T10:00:00.000Z",
  ticketPrice: 500,
  totalTickets: 50,
  availableTickets: 30,
  images: [],
};

const renderEventDetails = () =>
  render(
    <MemoryRouter initialEntries={["/events/123"]}>
      <Routes>
        <Route path="/events/:id" element={<EventDetails />} />
      </Routes>
    </MemoryRouter>,
  );

describe("Event Details", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch event details using event ID", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/events/123");
    });
  });

  it("should display event name", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    expect(
      await screen.findByRole("heading", { name: "React Workshop" }),
    ).toBeInTheDocument();
  });

  it("should display venue and category", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    expect(await screen.findByText(/venue: bengaluru/i)).toBeInTheDocument();
    expect(screen.getByText("Category: workshop")).toBeInTheDocument();
  });

  it("should display ticket price and available seats", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    expect(await screen.findByText(/ticket price: ₹500/i)).toBeInTheDocument();
    expect(screen.getByText("Available Seats: 30")).toBeInTheDocument();
  });

  it("should display loading state", () => {
    api.get.mockReturnValue(new Promise(() => {}));

    renderEventDetails();

    expect(screen.getByText(/loading event details/i)).toBeInTheDocument();
  });

  it("should display error when event fetching fails", async () => {
    api.get.mockRejectedValue({
      response: {
        data: { message: "Event not found" },
      },
    });

    renderEventDetails();

    expect(await screen.findByText(/event not found/i)).toBeInTheDocument();
  });

  it("should display Book Tickets button", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    expect(
      await screen.findByRole("button", { name: /book tickets/i }),
    ).toBeInTheDocument();
  });

  it("should allow the user to select ticket quantity", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    expect(
      await screen.findByLabelText(/number of tickets/i),
    ).toBeInTheDocument();
  });

  it("should calculate the total ticket price", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    renderEventDetails();

    const quantityInput = await screen.findByLabelText(/number of tickets/i);

    fireEvent.change(quantityInput, {
      target: { value: "2" },
    });

    expect(screen.getByText("Total: ₹1000")).toBeInTheDocument();
  });

  it("should book tickets using the booking API", async () => {
    const user = userEvent.setup();

    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    api.post.mockResolvedValue({
      data: {
        success: true,
        message: "Booking confirmed",
        data: {
          booking: {
            tickets: 2,
            totalPrice: 1000,
            status: "confirmed",
          },
        },
      },
    });

    renderEventDetails();

    const quantityInput = await screen.findByLabelText(/number of tickets/i);

    fireEvent.change(quantityInput, {
      target: { value: "2" },
    });

    await user.click(screen.getByRole("button", { name: /book tickets/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/events/123/book", {
        tickets: 2,
      });
    });

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
  });

  it("should display an error when booking fails", async () => {
    const user = userEvent.setup();

    api.get.mockResolvedValue({
      data: { success: true, data: mockEvent },
    });

    api.post.mockRejectedValue({
      response: {
        data: { message: "Not enough seats available" },
      },
    });

    renderEventDetails();

    await screen.findByRole("button", { name: /book tickets/i });

    await user.click(screen.getByRole("button", { name: /book tickets/i }));

    expect(
      await screen.findByText(/not enough seats available/i),
    ).toBeInTheDocument();
  });
});

// Booking record for My Bookings tests
const mockBooking = {
  _id: "booking123",
  tickets: 2,
  totalPrice: 1000,
  status: "confirmed",
  bookingDate: "2026-12-10T10:00:00.000Z",
  event: {
    _id: "event123",
    title: "React Workshop",
    eventCode: "EVT001",
    venue: "Bengaluru",
    eventDate: "2027-01-15T10:00:00.000Z",
    ticketPrice: 500,
  },
};

const renderMyBookings = () =>
  render(
    <MemoryRouter>
      <MyBookings />
    </MemoryRouter>,
  );

describe("My Bookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the My Bookings heading", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [mockBooking] } },
    });

    renderMyBookings();

    expect(
      await screen.findByRole("heading", { name: /my bookings/i }),
    ).toBeInTheDocument();
  });

  it("should fetch bookings from the API", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [mockBooking] } },
    });

    renderMyBookings();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/bookings/me");
    });
  });

  it("should display booking details", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [mockBooking] } },
    });

    renderMyBookings();

    expect(await screen.findByText("React Workshop")).toBeInTheDocument();
    expect(screen.getByText(/Event Code: EVT001/i)).toBeInTheDocument();
    expect(screen.getByText(/Venue: Bengaluru/i)).toBeInTheDocument();
    expect(screen.getByText(/Tickets: 2/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Price: ₹1000/i)).toBeInTheDocument();
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument();
  });

  it("should display empty state when there are no bookings", async () => {
    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [] } },
    });

    renderMyBookings();

    expect(await screen.findByText(/no bookings found/i)).toBeInTheDocument();
  });

  it("should display an error when fetching bookings fails", async () => {
    api.get.mockRejectedValue({
      response: { data: { message: "Failed to fetch bookings" } },
    });

    renderMyBookings();

    expect(
      await screen.findByText("Failed to fetch bookings"),
    ).toBeInTheDocument();
  });

  it("should cancel a booking", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);

    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [mockBooking] } },
    });

    api.post.mockResolvedValue({
      data: {
        success: true,
        message: "Booking cancelled successfully.",
        data: {
          booking: { ...mockBooking, status: "cancelled" },
        },
      },
    });

    renderMyBookings();

    await user.click(await screen.findByRole("button", { name: /cancel/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/bookings/booking123/cancel");
    });

    expect(await screen.findByText(/cancelled/i)).toBeInTheDocument();
  });

  it("should display an error when cancellation fails", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);

    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [mockBooking] } },
    });

    api.post.mockRejectedValue({
      response: {
        data: { message: "Cannot cancel booking after the event has started." },
      },
    });

    renderMyBookings();

    await user.click(await screen.findByRole("button", { name: /cancel/i }));

    expect(
      await screen.findByText(
        "Cannot cancel booking after the event has started.",
      ),
    ).toBeInTheDocument();
  });

  it("should not cancel booking when user rejects confirmation", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(false);

    api.get.mockResolvedValue({
      data: { success: true, data: { bookings: [mockBooking] } },
    });

    renderMyBookings();

    await user.click(await screen.findByRole("button", { name: /cancel/i }));

    expect(window.confirm).toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });
});

describe("User Layout", () => {
  it("should display navigation links", () => {
    render(
      <Provider
        store={configureStore({
          reducer: {
            auth: (state = {}) => state,
          },
        })}
      >
        <MemoryRouter initialEntries={["/home"]}>
          <Routes>
            <Route element={<UserLayout />}>
              <Route path="/home" element={<div>Home Page</div>} />
              <Route path="/events" element={<div>Events Page</div>} />
              <Route path="/bookings" element={<div>Bookings Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /events/i })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /my bookings/i }),
    ).toBeInTheDocument();
  });

  it("should navigate to My Bookings", async () => {
    const user = userEvent.setup();

    render(
      <Provider
        store={configureStore({
          reducer: {
            auth: (state = {}) => state,
          },
        })}
      >
        <MemoryRouter initialEntries={["/home"]}>
          <Routes>
            <Route element={<UserLayout />}>
              <Route path="/home" element={<div>Home Page</div>} />
              <Route path="/bookings" element={<div>Bookings Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await user.click(screen.getByRole("link", { name: /my bookings/i }));

    expect(screen.getByText("Bookings Page")).toBeInTheDocument();
  });
});
