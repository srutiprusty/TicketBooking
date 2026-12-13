import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminEvents from "../pages/admin/AdminEvents";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockEvents = [
  {
    _id: "event1",
    eventCode: "EVT001",
    title: "Tech Conference",
    description: "A technology conference",
    venue: "Bengaluru",
    eventDate: "2027-01-15T10:00:00.000Z",
    category: "conference",
    ticketPrice: 500,
    totalTickets: 100,
    availableTickets: 100,
    images: [],
  },
  {
    _id: "event2",
    eventCode: "EVT002",
    title: "Music Festival",
    description: "A music festival",
    venue: "Mumbai",
    eventDate: "2027-02-20T12:00:00.000Z",
    category: "concert",
    ticketPrice: 800,
    totalTickets: 200,
    availableTickets: 200,
    images: [],
  },
];

const mockApiResponse = (events = mockEvents) => ({
  data: { data: events },
});

describe("AdminEvents - Add Event", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse([]));
  });

  it("should display the Admin Events heading", () => {
    render(<AdminEvents />);

    expect(
      screen.getByRole("heading", { name: /admin events/i }),
    ).toBeInTheDocument();
  });

  it("should display the Add Event button", () => {
    render(<AdminEvents />);

    expect(
      screen.getByRole("button", { name: /add event/i }),
    ).toBeInTheDocument();
  });

  it("should open the Add Event form when clicked", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await user.click(screen.getByRole("button", { name: /add event/i }));

    expect(screen.getByLabelText(/event code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/event title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/venue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^category$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date & time/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ticket price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/total tickets/i)).toBeInTheDocument();
  });

  it("should show validation when submitting an empty form", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await user.click(screen.getByRole("button", { name: /add event/i }));
    await user.click(screen.getByRole("button", { name: /create event/i }));

    expect(screen.getByText(/please fill in all fields/i)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("should create an event with valid details", async () => {
    const user = userEvent.setup();

    api.post.mockResolvedValue({
      data: { success: true, message: "Event created successfully" },
    });

    render(<AdminEvents />);

    await user.click(screen.getByRole("button", { name: /add event/i }));

    await user.type(screen.getByLabelText(/event code/i), "EVT001");
    await user.type(screen.getByLabelText(/event title/i), "Tech Conference");
    await user.type(
      screen.getByLabelText(/description/i),
      "A technology conference",
    );
    await user.type(screen.getByLabelText(/venue/i), "Bengaluru");

    await user.selectOptions(
      screen.getByLabelText("Category", { exact: true }),
      "conference",
    );

    await user.type(screen.getByLabelText(/date & time/i), "2027-01-15T10:00");
    await user.type(screen.getByLabelText(/ticket price/i), "500");
    await user.type(screen.getByLabelText(/total tickets/i), "100");

    await user.click(screen.getByRole("button", { name: /create event/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/events",
        expect.objectContaining({
          eventCode: "EVT001",
          title: "Tech Conference",
          description: "A technology conference",
          venue: "Bengaluru",
          category: "conference",
          ticketPrice: 500,
          totalTickets: 100,
          eventDate: expect.any(String),
        }),
      );
    });
  });

  it("should reject an invalid ticket price", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await user.click(screen.getByRole("button", { name: /add event/i }));

    await user.type(screen.getByLabelText(/event code/i), "EVT001");
    await user.type(screen.getByLabelText(/event title/i), "Tech Conference");
    await user.type(
      screen.getByLabelText(/description/i),
      "A technology conference",
    );
    await user.type(screen.getByLabelText(/venue/i), "Bengaluru");

    await user.selectOptions(
      screen.getByLabelText("Category", { exact: true }),
      "conference",
    );

    await user.type(screen.getByLabelText(/date & time/i), "2027-01-15T10:00");
    await user.type(screen.getByLabelText(/ticket price/i), "-100");
    await user.type(screen.getByLabelText(/total tickets/i), "100");

    await user.click(screen.getByRole("button", { name: /create event/i }));

    expect(
      screen.getByText(/valid ticket price and ticket count/i),
    ).toBeInTheDocument();

    expect(api.post).not.toHaveBeenCalled();
  });

  it("should close the Add Event form when Cancel is clicked", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await user.click(screen.getByRole("button", { name: /add event/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));

    expect(screen.queryByLabelText(/event code/i)).not.toBeInTheDocument();
  });
});

/* View Events */

describe("AdminEvents - View Events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display the event table headings", () => {
    api.get.mockResolvedValue(mockApiResponse([]));

    render(<AdminEvents />);

    expect(
      screen.getByRole("columnheader", { name: /serial number/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: /image/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: /^name$/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: /^date$/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("columnheader", { name: /^venue$/i }),
    ).toBeInTheDocument();
  });

  it("should fetch events from the API when the component loads", async () => {
    api.get.mockResolvedValue(mockApiResponse());

    render(<AdminEvents />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/events");
    });
  });

  it("should display the fetched events in the table", async () => {
    api.get.mockResolvedValue(mockApiResponse());

    render(<AdminEvents />);

    expect(await screen.findByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(screen.getByText("Bengaluru")).toBeInTheDocument();
    expect(screen.getByText("Mumbai")).toBeInTheDocument();
  });

  it("should display an empty message when no events exist", async () => {
    api.get.mockResolvedValue(mockApiResponse([]));

    render(<AdminEvents />);

    expect(await screen.findByText(/no events found/i)).toBeInTheDocument();
  });

  it("should display an error when fetching events fails", async () => {
    api.get.mockRejectedValue({
      response: {
        data: { message: "Failed to fetch events." },
      },
    });

    render(<AdminEvents />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to fetch events.",
    );
  });
});

/* Search Events */

describe("Search Events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse());
  });

  it("should display a search input", () => {
    render(<AdminEvents />);

    expect(screen.getByPlaceholderText("Search events...")).toBeInTheDocument();
  });

  it("should filter events by title", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.type(screen.getByPlaceholderText("Search events..."), "Music");

    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(screen.queryByText("Tech Conference")).not.toBeInTheDocument();
  });

  it("should search events without case sensitivity", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.type(screen.getByPlaceholderText("Search events..."), "tech");

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
    expect(screen.queryByText("Music Festival")).not.toBeInTheDocument();
  });

  it("should display a message when no matching events are found", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.type(screen.getByPlaceholderText("Search events..."), "Cricket");

    expect(screen.getByText("No matching events found.")).toBeInTheDocument();
  });

  it("should display all events when the search is cleared", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const searchInput = screen.getByPlaceholderText("Search events...");

    await user.type(searchInput, "Music");
    expect(screen.queryByText("Tech Conference")).not.toBeInTheDocument();

    await user.clear(searchInput);

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
  });
});

/* Filter Events */

describe("Filter Events by Category", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse());
  });

  it("should display a category filter", () => {
    render(<AdminEvents />);

    expect(screen.getByLabelText(/filter by category/i)).toBeInTheDocument();
  });

  it("should display all events by default", async () => {
    render(<AdminEvents />);

    expect(await screen.findByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
  });

  it("should filter events by selected category", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.selectOptions(
      screen.getByLabelText(/filter by category/i),
      "conference",
    );

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
    expect(screen.queryByText("Music Festival")).not.toBeInTheDocument();
  });

  it("should display a message when no events match the category", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.selectOptions(
      screen.getByLabelText(/filter by category/i),
      "workshop",
    );

    expect(screen.getByText("No matching events found.")).toBeInTheDocument();
  });

  it("should show all events when the category filter is reset", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const categoryFilter = screen.getByLabelText(/filter by category/i);

    await user.selectOptions(categoryFilter, "conference");
    await user.selectOptions(categoryFilter, "all");

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
  });
});

/* Edit Event */

describe("AdminEvents - Edit Event", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse());
  });

  it("should display an Edit button for each event", async () => {
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    expect(screen.getAllByRole("button", { name: /edit/i })).toHaveLength(2);
  });

  it("should open the edit form with existing event details", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const editButtons = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editButtons[0]);

    expect(screen.getByLabelText("Event Code")).toHaveValue("EVT001");
    expect(screen.getByLabelText("Event Title")).toHaveValue("Tech Conference");
    expect(screen.getByLabelText("Description")).toHaveValue(
      "A technology conference",
    );
    expect(screen.getByLabelText("Venue")).toHaveValue("Bengaluru");
    expect(screen.getByLabelText("Category", { exact: true })).toHaveValue(
      "conference",
    );
    expect(screen.getByLabelText("Ticket Price")).toHaveValue(500);
    expect(screen.getByLabelText("Total Tickets")).toHaveValue(100);
  });

  it("should close the edit form when Cancel is clicked", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const editButtons = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editButtons[0]);
    await user.click(screen.getByRole("button", { name: /cancel/i }));

    expect(screen.queryByLabelText("Event Code")).not.toBeInTheDocument();
  });
});

/* Delete Event */

describe("AdminEvents - Delete Event", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse());
  });

  it("should display a Delete button for each event", async () => {
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const rows = screen.getAllByRole("row");

    expect(
      within(rows[1]).getByRole("button", { name: /delete/i }),
    ).toBeInTheDocument();
  });

  it("should show a confirmation popup when Delete is clicked", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const row = screen.getByText("Tech Conference").closest("tr");
    await user.click(within(row).getByRole("button", { name: /delete/i }));

    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
  });

  it("should close the confirmation popup when Cancel is clicked", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const row = screen.getByText("Tech Conference").closest("tr");
    await user.click(within(row).getByRole("button", { name: /delete/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));

    expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument();
  });

  it("should call api.delete with the selected event ID when confirmed", async () => {
    const user = userEvent.setup();

    api.delete.mockResolvedValue({
      data: { message: "Event deleted successfully" },
    });

    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const row = screen.getByText("Tech Conference").closest("tr");
    await user.click(within(row).getByRole("button", { name: /delete/i }));

    await user.click(
      within(
        screen.getByRole("heading", { name: "Delete Event" }).parentElement,
      ).getByRole("button", { name: /^delete$/i }),
    );

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith("/events/event1");
    });
  });

  it("should display an error if deleting an event fails", async () => {
    const user = userEvent.setup();

    api.delete.mockRejectedValue({
      response: {
        data: { message: "Failed to delete event" },
      },
    });

    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const row = screen.getByText("Tech Conference").closest("tr");
    await user.click(within(row).getByRole("button", { name: /delete/i }));

    await user.click(
      within(
        screen.getByRole("heading", { name: "Delete Event" }).parentElement,
      ).getByRole("button", { name: /^delete$/i }),
    );

    expect(
      await screen.findByText("Failed to delete event"),
    ).toBeInTheDocument();
  });
});

/* Pagination */

describe("AdminEvents - Pagination", () => {
  const paginatedEvents = Array.from({ length: 12 }, (_, index) => ({
    _id: `event${index + 1}`,
    eventCode: `EVT${index + 1}`,
    title: `Event ${index + 1}`,
    description: `Description ${index + 1}`,
    venue: "Bengaluru",
    category: "conference",
    eventDate: "2027-01-15T10:00:00.000Z",
    ticketPrice: 500,
    totalTickets: 100,
    availableTickets: 100,
    images: [],
  }));

  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse(paginatedEvents));
  });

  it("should display pagination controls when events exceed the page limit", async () => {
    render(<AdminEvents />);

    await screen.findByText("Event 1");

    expect(screen.getByRole("button", { name: /next/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /previous/i }),
    ).toBeInTheDocument();
  });

  it("should display only 5 events on the first page", async () => {
    render(<AdminEvents />);

    await screen.findByText("Event 1");

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByText(`Event ${i}`)).toBeInTheDocument();
    }

    expect(screen.queryByText("Event 6")).not.toBeInTheDocument();
  });

  it("should navigate to the next page", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Event 1");
    await user.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.getByText("Event 6")).toBeInTheDocument();
    expect(screen.queryByText("Event 1")).not.toBeInTheDocument();
  });

  it("should navigate to the previous page", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Event 1");
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /previous/i }));

    expect(screen.getByText("Event 1")).toBeInTheDocument();
    expect(screen.queryByText("Event 6")).not.toBeInTheDocument();
  });
});

/* Integration Testing */

describe("AdminEvents - Integration Testing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApiResponse());
  });

  it("should load and display events from the API", async () => {
    render(<AdminEvents />);

    expect(await screen.findByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();

    expect(api.get).toHaveBeenCalledWith("/events");
  });

  it("should allow searching and filtering events together", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.type(screen.getByPlaceholderText("Search events..."), "Tech");

    await user.selectOptions(
      screen.getByLabelText("Filter by Category"),
      "conference",
    );

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
    expect(screen.queryByText("Music Festival")).not.toBeInTheDocument();
  });

  it("should show an empty message when no events match", async () => {
    const user = userEvent.setup();
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    await user.type(
      screen.getByPlaceholderText("Search events..."),
      "NonExistingEvent",
    );

    expect(screen.getByText("No matching events found.")).toBeInTheDocument();
  });
});
