import { useEffect, useState } from "react";
import api from "../../services/api";

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [imageFiles, setImageFiles] = useState([]);

  const eventsPerPage = 5;

  const initialForm = {
    eventCode: "",
    title: "",
    description: "",
    venue: "",
    category: "",
    eventDate: "",
    ticketPrice: "",
    totalTickets: "",
  };

  const [formData, setFormData] = useState(initialForm);

  // Fetch events
  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/events");

      const eventList =
        response.data?.data?.events ??
        response.data?.data ??
        response.data?.events ??
        [];

      setEvents(Array.isArray(eventList) ? eventList : []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Search events by name
  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);

  const startIndex = (currentPage - 1) * eventsPerPage;

  const paginatedEvents = filteredEvents.slice(
    startIndex,
    startIndex + eventsPerPage,
  );
  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  //imge upload
  const handleImageChange = (e) => {
    setImageFiles(Array.from(e.target.files).slice(0, 3));
  };
  const resetForm = () => {
    setFormData(initialForm);
    setImageFiles([]);
  };
  // JSON when there are no images, multipart FormData when there are
  const buildRequestBody = (payload) => {
    if (imageFiles.length === 0) return payload;

    const body = new FormData();
    Object.entries(payload).forEach(([key, value]) => body.append(key, value));
    imageFiles.forEach((file) => body.append("image", file));
    return body;
  };
  // Create event
  const handleAddEvent = async (e) => {
    e.preventDefault();
    setError("");

    const {
      eventCode,
      title,
      description,
      venue,
      category,
      eventDate,
      ticketPrice,
      totalTickets,
    } = formData;

    if (
      !eventCode.trim() ||
      !title.trim() ||
      !description.trim() ||
      !venue.trim() ||
      !category ||
      !eventDate ||
      ticketPrice === "" ||
      totalTickets === ""
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (
      !Number.isFinite(Number(ticketPrice)) ||
      Number(ticketPrice) < 0 ||
      !Number.isInteger(Number(totalTickets)) ||
      Number(totalTickets) <= 0
    ) {
      setError("Please enter a valid ticket price and ticket count.");
      return;
    }

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        venue: venue.trim(),
        category,
        eventDate: new Date(eventDate).toISOString(),
        ticketPrice: Number(ticketPrice),
        totalTickets: Number(totalTickets),
      };

      if (editingEvent) {
        await api.put(`/events/${editingEvent._id}`, buildRequestBody(payload));
      } else {
        await api.post(
          "/events",
          buildRequestBody({
            ...payload,
            eventCode: eventCode.trim().toUpperCase(),
          }),
        );
      }

      setShowAddModal(false);
      setEditingEvent(null);
      resetForm();
      setCurrentPage(1);
      fetchEvents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (editingEvent
            ? "Failed to update event."
            : "Failed to create event."),
      );
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingEvent(null);
    resetForm();
    setError("");
  };

  const handleEdit = (event) => {
    setEditingEvent(event);

    setFormData({
      eventCode: event.eventCode || "",
      title: event.title || "",
      description: event.description || "",
      venue: event.venue || "",
      category: event.category || "",
      eventDate: event.eventDate
        ? new Date(event.eventDate).toISOString().slice(0, 16)
        : "",
      ticketPrice: event.ticketPrice ?? "",
      totalTickets: event.totalTickets ?? "",
    });

    setError("");
    setShowAddModal(true);
  };

  const handleDeleteEvent = async () => {
    if (!deletingEvent) return;

    try {
      setDeleteLoading(true);
      setError("");

      await api.delete(`/events/${deletingEvent._id}`);

      setDeletingEvent(null);
      setCurrentPage(1);
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete event");
    } finally {
      setDeleteLoading(false);
    }
  };
  return (
    <div>
      {" "}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin Events</h1>

        <button
          onClick={() => {
            setError("");
            setShowAddModal(true);
          }}
          className="rounded-lg bg-lime px-5 py-2 font-semibold text-ink"
        >
          Add Event
        </button>
      </div>
      {error && !showAddModal && (
        <p role="alert" className="mt-4 text-danger">
          {error}
        </p>
      )}
      {/* Search Events */}
      <div className="mt-6">
        <input
          type="text"
          placeholder="Search events..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full rounded-lg border border-ink bg-moss p-3 text-white outline-none focus:border-lime"
        />
        <div className="mt-4">
          <label htmlFor="categoryFilter" className="mb-2 block">
            Filter by Category
          </label>

          <select
            id="categoryFilter"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-ink bg-moss p-3 text-white outline-none focus:border-lime"
          >
            <option value="all">All Categories</option>
            <option value="conference">Conference</option>
            <option value="workshop">Workshop</option>
            <option value="concert">Concert</option>
            <option value="sports">Sports</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      {/* Events Table */}
      <div className="mt-6 overflow-x-auto rounded-xl bg-moss">
        <table className="w-full text-left">
          <thead className="bg-ink text-white">
            <tr>
              <th className="p-4">Serial Number</th>
              <th className="p-4">Image</th>
              <th className="p-4">Name</th>
              <th className="p-4">Date</th>
              <th className="p-4">Venue</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="p-6 text-center">
                  Loading events...
                </td>
              </tr>
            ) : error && !showAddModal ? (
              <tr>
                <td colSpan="6" className="p-6 text-center">
                  Unable to load events.
                </td>
              </tr>
            ) : events.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-muted">
                  No events found.
                </td>
              </tr>
            ) : filteredEvents.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-muted">
                  No matching events found.
                </td>
              </tr>
            ) : (
              paginatedEvents.map((event, index) => (
                <tr key={event._id} className="border-t border-ink">
                  <td className="p-4">{startIndex + index + 1}</td>

                  <td className="p-4">
                    {event.images?.length > 0 ? (
                      <img
                        src={event.images[0].url}
                        alt={event.title}
                        className="h-12 w-16 rounded object-cover"
                      />
                    ) : (
                      <span className="text-muted">No image</span>
                    )}
                  </td>

                  <td className="p-4">{event.title}</td>

                  <td className="p-4">
                    {new Date(event.eventDate).toLocaleString()}{" "}
                  </td>

                  <td className="p-4">{event.venue}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(event)}
                        className="rounded-lg bg-sky px-3 py-2 text-white"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeletingEvent(event);
                          setError("");
                        }}
                        className="rounded-lg bg-danger px-3 py-2 text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-muted">
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + eventsPerPage, filteredEvents.length)} of{" "}
            {filteredEvents.length} events
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1}
              className="rounded-lg bg-moss px-4 py-2 text-white disabled:opacity-40"
            >
              Previous
            </button>

            <span className="rounded-lg bg-ink px-4 py-2 text-white">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage === totalPages}
              className="rounded-lg bg-moss px-4 py-2 text-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-3 sm:p-4">
          <div
            className="no-scrollbar max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-moss p-4 sm:p-6"
            style={{ scrollbarWidth: "none" }}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingEvent ? "Edit Event" : "Add Event"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="text-xl text-white"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="space-y-4">
              <div>
                <label htmlFor="eventCode">Event Code</label>
                <input
                  id="eventCode"
                  name="eventCode"
                  value={formData.eventCode}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                />
              </div>

              <div>
                <label htmlFor="eventName">Event Title</label>
                <input
                  id="eventName"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                />
              </div>
              <div>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                />
              </div>
              <div>
                <label htmlFor="venue">Venue</label>
                <input
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                />
              </div>

              <div>
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                >
                  <option value="">Select category</option>
                  <option value="conference">Conference</option>
                  <option value="workshop">Workshop</option>
                  <option value="concert">Concert</option>
                  <option value="sports">Sports</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="eventDate">Date &amp; Time</label>
                <input
                  id="eventDate"
                  name="eventDate"
                  type="datetime-local"
                  value={formData.eventDate}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ticketPrice">Ticket Price</label>
                  <input
                    id="ticketPrice"
                    name="ticketPrice"
                    type="number"
                    value={formData.ticketPrice}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                  />
                </div>

                <div>
                  <label htmlFor="totalTickets">Total Tickets</label>
                  <input
                    id="totalTickets"
                    name="totalTickets"
                    type="number"
                    value={formData.totalTickets}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg bg-deep p-3 text-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="images">Event Images (max 3)</label>
                <input
                  id="images"
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="mt-1 w-full rounded-lg bg-deep p-3 text-white file:mr-3 file:rounded-lg file:border-0 file:bg-lime file:px-4 file:py-2 file:font-semibold file:text-ink"
                />
                {imageFiles.length > 0 && (
                  <p className="mt-2 text-sm text-muted">
                    {imageFiles.length} image{imageFiles.length > 1 ? "s" : ""}{" "}
                    selected
                  </p>
                )}
              </div>
              {error && (
                <p role="alert" className="text-danger">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                {" "}
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg bg-ink px-5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-lime px-5 py-2 font-semibold text-ink"
                >
                  {editingEvent ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deletingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-3 sm:p-4">
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-moss p-4 shadow-xl sm:p-6"
            style={{ scrollbarWidth: "none" }}
          >
            {" "}
            <h2 className="text-xl font-bold text-white">Delete Event</h2>
            <p className="mt-3 text-muted">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {deletingEvent.title}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {" "}
              <button
                type="button"
                onClick={() => setDeletingEvent(null)}
                disabled={deleteLoading}
                className="rounded-lg bg-ink px-4 py-2 text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteEvent}
                disabled={deleteLoading}
                className="rounded-lg bg-danger px-4 py-2 text-white disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEvents;
