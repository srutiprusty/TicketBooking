import { useEffect, useState } from "react";
import { ImageOff, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import api from "../../services/api";

/* ------------------------------------------------------------------ */
/* Shared style tokens                                                 */
/* ------------------------------------------------------------------ */
const fieldClass =
  "mt-1 w-full rounded-md border border-kraft-dark/60 bg-parchment px-3.5 py-2.5 text-cocoa placeholder:text-sepia/70 outline-none focus:border-stamp focus:ring-2 focus:ring-stamp/20";
const labelClass =
  "block font-display text-sm tracking-wider text-charcoal uppercase";
const secondaryBtn =
  "rounded-md border border-kraft-dark/70 bg-parchment px-5 py-2 font-semibold text-cocoa transition hover:bg-kraft/40 disabled:cursor-not-allowed disabled:opacity-50";
const primaryBtn =
  "rounded-md bg-stamp px-5 py-2 font-semibold text-parchment transition hover:bg-stamp-dark disabled:cursor-not-allowed disabled:opacity-50";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp focus-visible:ring-offset-1";

const CATEGORY_OPTIONS = [
  { value: "conference", label: "Conference" },
  { value: "workshop", label: "Workshop" },
  { value: "concert", label: "Concert" },
  { value: "sports", label: "Sports" },
  { value: "other", label: "Other" },
];

const STATUS_META = {
  live: {
    label: "Live",
    className: "border-emerald-700/40 bg-emerald-700/10 text-emerald-800",
  },
  soldout: {
    label: "Sold out",
    className: "border-stamp/50 bg-stamp/10 text-stamp",
  },
  ended: {
    label: "Ended",
    className: "border-kraft-dark/60 bg-kraft/40 text-sepia",
  },
};

const TABS = [
  { key: "all", label: "All" },
  { key: "live", label: "Live" },
  { key: "soldout", label: "Sold out" },
  { key: "ended", label: "Ended" },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// The Event model has no status field, so it is derived from date + stock.
const getStatus = (event) => {
  if (new Date(event.eventDate) < new Date()) return "ended";
  if (typeof event.availableTickets === "number" && event.availableTickets <= 0)
    return "soldout";
  return "live";
};

const getSales = (event) => {
  const total = Number(event.totalTickets) || 0;
  const available = Number(event.availableTickets ?? total);
  const sold = Math.min(total, Math.max(0, total - available));
  const percent = total > 0 ? Math.round((sold / total) * 100) : 0;
  const revenue = sold * (Number(event.ticketPrice) || 0);
  return { total, sold, percent, revenue };
};

const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

// <input type="datetime-local"> wants local time, not UTC.
const toDateTimeLocal = (value) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

// 1 … 4 5 6 … 12
const getPageNumbers = (current, total) => {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...wanted]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result = [];
  pages.forEach((page, i) => {
    if (i > 0 && page - pages[i - 1] > 1) result.push(`gap-${page}`);
    result.push(page);
  });
  return result;
};

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // list-level (fetch) error
  const [formError, setFormError] = useState(""); // add / edit modal error
  const [deleteError, setDeleteError] = useState(""); // delete modal error
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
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

      // "/events" may only return upcoming events, while "/events/search"
      // (no query) returns every event, past included. Load both and merge
      // by _id so ended events show up in the Ended tab.
      const [listResult, allResult] = await Promise.allSettled([
        api.get("/events"),
        api.get("/events/search"),
      ]);

      // The main list must succeed; the "all events" call is a bonus.
      if (listResult.status === "rejected") throw listResult.reason;

      const extractEvents = (response) => {
        const list =
          response?.data?.data?.events ??
          response?.data?.data ??
          response?.data?.events ??
          [];
        return Array.isArray(list) ? list : [];
      };

      const merged = new Map();
      [
        ...extractEvents(listResult.value),
        ...(allResult.status === "fulfilled"
          ? extractEvents(allResult.value)
          : []),
      ].forEach((event) => {
        if (!merged.has(event._id)) merged.set(event._id, event);
      });

      setEvents([...merged.values()]);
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

  // Close whichever dialog is open with Escape
  useEffect(() => {
    if (!showAddModal && !deletingEvent) return;
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (deletingEvent) {
        if (!deleteLoading) setDeletingEvent(null);
      } else {
        setShowAddModal(false);
        setEditingEvent(null);
        setFormData(initialForm);
        setImageFiles([]);
        setFormError("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAddModal, deletingEvent, deleteLoading]);

  // Search by name + category; tab counts reflect this scope
  const scopedEvents = events.filter((event) => {
    const matchesSearch = event.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const tabCounts = scopedEvents.reduce(
    (acc, event) => {
      acc[getStatus(event)] += 1;
      return acc;
    },
    { all: scopedEvents.length, live: 0, soldout: 0, ended: 0 },
  );

  const filteredEvents =
    activeTab === "all"
      ? scopedEvents
      : scopedEvents.filter((event) => getStatus(event) === activeTab);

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

  // Image upload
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

  // Create / update event
  const handleAddEvent = async (e) => {
    e.preventDefault();
    setFormError("");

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
      setFormError("Please fill in all fields.");
      return;
    }

    if (
      !Number.isFinite(Number(ticketPrice)) ||
      Number(ticketPrice) < 0 ||
      !Number.isInteger(Number(totalTickets)) ||
      Number(totalTickets) <= 0
    ) {
      setFormError("Please enter a valid ticket price and ticket count.");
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
      setFormError(
        err.response?.data?.message ||
          (editingEvent
            ? "Failed to update event."
            : "Failed to create event."),
      );
    }
  };

  const openAddModal = () => {
    setFormError("");
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingEvent(null);
    resetForm();
    setFormError("");
  };

  const handleEdit = (event) => {
    setEditingEvent(event);

    setFormData({
      eventCode: event.eventCode || "",
      title: event.title || "",
      description: event.description || "",
      venue: event.venue || "",
      category: event.category || "",
      eventDate: event.eventDate ? toDateTimeLocal(event.eventDate) : "",
      ticketPrice: event.ticketPrice ?? "",
      totalTickets: event.totalTickets ?? "",
    });

    setImageFiles([]);
    setFormError("");
    setShowAddModal(true);
  };

  const handleDeleteEvent = async () => {
    if (!deletingEvent) return;

    try {
      setDeleteLoading(true);
      setDeleteError("");

      await api.delete(`/events/${deletingEvent._id}`);

      setDeletingEvent(null);
      setCurrentPage(1);
      await fetchEvents();
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Failed to delete event");
    } finally {
      setDeleteLoading(false);
    }
  };

  const resetPageAnd = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  const headerCell = "p-3 whitespace-nowrap";

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold tracking-wide text-charcoal uppercase sm:text-4xl">
              Admin Events
            </h1>
            <span className="tk-stamp text-xs text-cocoa">Event roster</span>
          </div>
          <p className="mt-1 text-sm text-sepia">Admin / Events</p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className={`inline-flex items-center justify-center gap-2 rounded-md bg-stamp px-5 py-2.5 font-display tracking-wider text-parchment uppercase transition hover:bg-stamp-dark ${focusRing}`}
        >
          <Plus size={18} aria-hidden="true" />
          Add Event
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 font-medium text-stamp">
          {error}
        </p>
      )}

      {/* Search + filter strip */}
      <div className="mt-6 grid items-end gap-3 rounded-lg border border-kraft-dark/40 bg-kraft/30 p-3 sm:grid-cols-[1fr_14rem]">
        {" "}
        <div className="relative">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sepia"
          />
          <input
            type="text"
            aria-label="Search events"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => resetPageAnd(setSearchTerm)(e.target.value)}
            className="h-[46px] w-full rounded-md border border-kraft-dark/60 bg-parchment py-0 pr-3.5 pl-10 text-cocoa placeholder:text-sepia/70 outline-none focus:border-stamp focus:ring-2 focus:ring-stamp/20"
          />
        </div>
        <div>
          <label htmlFor="categoryFilter" className={labelClass}>
            Filter by Category
          </label>
          <select
            id="categoryFilter"
            value={selectedCategory}
            onChange={(e) => resetPageAnd(setSelectedCategory)(e.target.value)}
            className={fieldClass}
          >
            <option value="all">All Categories</option>
            {CATEGORY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Status tabs */}
      <div
        role="tablist"
        aria-label="Event status"
        className="mt-5 flex gap-2 overflow-x-auto border-b border-kraft-dark/40 pb-0"
      >
        {TABS.map(({ key, label }) => {
          const selected = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => resetPageAnd(setActiveTab)(key)}
              className={`-mb-px shrink-0 rounded-t-md border border-b-0 px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${focusRing} ${
                selected
                  ? "border-kraft-dark/60 bg-parchment text-charcoal"
                  : "border-transparent text-sepia hover:bg-kraft/40 hover:text-charcoal"
              }`}
            >
              {label} ({tabCounts[key]})
            </button>
          );
        })}
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto rounded-b-lg border border-t-0 border-kraft-dark/40 bg-parchment">
        <table className="w-full min-w-[1020px] text-left text-sm">
          <thead className="bg-kraft/60 font-display tracking-wider text-charcoal uppercase">
            <tr>
              <th className={headerCell}>Serial Number</th>
              <th className={headerCell}>Image</th>
              <th className={headerCell}>Name</th>
              <th className={headerCell}>Date</th>
              <th className={headerCell}>Venue</th>
              <th className={headerCell}>Capacity / Sales</th>
              <th className={headerCell}>Revenue</th>
              <th className={headerCell}>Status</th>
              <th className={headerCell}>Actions</th>
            </tr>
          </thead>

          <tbody className="text-cocoa">
            {loading ? (
              <tr>
                <td colSpan="9" className="p-8 text-center text-sepia">
                  Loading events...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="9" className="p-8 text-center text-sepia">
                  Unable to load events.
                </td>
              </tr>
            ) : events.length === 0 ? (
              <tr>
                <td colSpan="9" className="p-8 text-center text-sepia">
                  No events found.
                </td>
              </tr>
            ) : filteredEvents.length === 0 ? (
              <tr>
                <td colSpan="9" className="p-8 text-center text-sepia">
                  No matching events found.
                </td>
              </tr>
            ) : (
              paginatedEvents.map((event, index) => {
                const status = STATUS_META[getStatus(event)];
                const { total, sold, percent, revenue } = getSales(event);

                return (
                  <tr
                    key={event._id}
                    className="border-t border-kraft-dark/30 align-middle transition-colors hover:bg-kraft/20"
                  >
                    <td className="p-3 text-sepia">{startIndex + index + 1}</td>

                    <td className="p-3">
                      {event.images?.length > 0 ? (
                        <img
                          src={event.images[0].url}
                          alt={event.title}
                          className="h-12 w-16 rounded border border-kraft-dark/40 object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-16 items-center justify-center rounded border border-dashed border-kraft-dark/60 text-sepia">
                          <ImageOff size={18} aria-hidden="true" />
                          <span className="sr-only">No image</span>
                        </span>
                      )}
                    </td>

                    <td className="p-3">
                      <div className="font-semibold text-charcoal">
                        {event.title}
                      </div>
                      <div className="mt-0.5 text-xs text-sepia capitalize">
                        {[event.category, event.eventCode]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      {formatDateTime(event.eventDate)}
                    </td>

                    <td className="p-3">{event.venue}</td>

                    <td className="p-3">
                      <div
                        className="h-2 w-36 overflow-hidden rounded-full bg-kraft/70"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded-full bg-stamp"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="mt-1 text-xs whitespace-nowrap text-sepia">
                        {sold.toLocaleString("en-IN")} /{" "}
                        {total.toLocaleString("en-IN")} sold ({percent}%)
                      </div>
                    </td>

                    <td className="p-3 font-semibold whitespace-nowrap text-charcoal">
                      ₹{revenue.toLocaleString("en-IN")}
                    </td>

                    <td className="p-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 font-display text-xs tracking-wider whitespace-nowrap uppercase ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(event)}
                          className={`inline-flex items-center gap-1.5 rounded-md border border-kraft-dark/70 bg-parchment px-3 py-1.5 font-semibold text-charcoal transition hover:bg-kraft/50 ${focusRing}`}
                        >
                          <Pencil size={14} aria-hidden="true" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeletingEvent(event);
                            setDeleteError("");
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-md bg-stamp px-3 py-1.5 font-semibold text-parchment transition hover:bg-stamp-dark ${focusRing}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <p className="text-sm text-sepia">
            Showing {startIndex + 1}–
            {Math.min(startIndex + eventsPerPage, filteredEvents.length)} of{" "}
            {filteredEvents.length} events
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1}
              className={`${secondaryBtn} px-4 ${focusRing}`}
            >
              Previous
            </button>

            {getPageNumbers(currentPage, totalPages).map((page) =>
              typeof page === "string" ? (
                <span key={page} aria-hidden="true" className="px-1 text-sepia">
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={page === currentPage ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-md px-2 text-sm font-semibold transition ${focusRing} ${
                    page === currentPage
                      ? "bg-charcoal text-parchment"
                      : "border border-kraft-dark/60 bg-parchment text-cocoa hover:bg-kraft/40"
                  }`}
                >
                  {page}
                </button>
              ),
            )}

            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage === totalPages}
              className={`${secondaryBtn} px-4 ${focusRing}`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-3 backdrop-blur-sm sm:p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="no-scrollbar max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border border-kraft-dark/50 bg-linear-to-b from-[#fffaf0] to-[#f4e8cc] p-4 shadow-2xl sm:p-6"
            style={{ scrollbarWidth: "none" }}
          >
            <div className="mb-5 flex items-center justify-between border-b border-dashed border-kraft-dark/60 pb-3">
              <h2 className="font-display text-xl font-bold tracking-wide text-charcoal uppercase">
                {editingEvent ? "Edit Event" : "Add Event"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className={`rounded-md p-1.5 text-cocoa transition hover:bg-kraft/50 ${focusRing}`}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="space-y-4">
              <div>
                <label htmlFor="eventCode" className={labelClass}>
                  Event Code
                </label>
                <input
                  id="eventCode"
                  name="eventCode"
                  value={formData.eventCode}
                  onChange={handleChange}
                  readOnly={Boolean(editingEvent)}
                  className={`${fieldClass} ${
                    editingEvent ? "cursor-not-allowed bg-kraft/30" : ""
                  }`}
                />
              </div>

              <div>
                <label htmlFor="eventName" className={labelClass}>
                  Event Title
                </label>
                <input
                  id="eventName"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="venue" className={labelClass}>
                  Venue
                </label>
                <input
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="category" className={labelClass}>
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={fieldClass}
                >
                  <option value="">Select category</option>
                  {CATEGORY_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="eventDate" className={labelClass}>
                  Date &amp; Time
                </label>
                <input
                  id="eventDate"
                  name="eventDate"
                  type="datetime-local"
                  value={formData.eventDate}
                  onChange={handleChange}
                  className={fieldClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ticketPrice" className={labelClass}>
                    Ticket Price
                  </label>
                  <input
                    id="ticketPrice"
                    name="ticketPrice"
                    type="number"
                    value={formData.ticketPrice}
                    onChange={handleChange}
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="totalTickets" className={labelClass}>
                    Total Tickets
                  </label>
                  <input
                    id="totalTickets"
                    name="totalTickets"
                    type="number"
                    value={formData.totalTickets}
                    onChange={handleChange}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="images" className={labelClass}>
                  Event Images (max 3)
                </label>
                <input
                  id="images"
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className={`${fieldClass} file:mr-3 file:rounded-md file:border-0 file:bg-charcoal file:px-4 file:py-1.5 file:font-semibold file:text-parchment`}
                />
                {imageFiles.length > 0 && (
                  <p className="mt-2 text-sm text-sepia">
                    {imageFiles.length} image{imageFiles.length > 1 ? "s" : ""}{" "}
                    selected
                  </p>
                )}
              </div>

              {formError && (
                <p role="alert" className="font-medium text-stamp">
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-dashed border-kraft-dark/60 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className={`${secondaryBtn} ${focusRing}`}
                >
                  Cancel
                </button>
                <button type="submit" className={`${primaryBtn} ${focusRing}`}>
                  {editingEvent ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deletingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-3 backdrop-blur-sm sm:p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-lg border border-kraft-dark/50 bg-linear-to-b from-[#fffaf0] to-[#f4e8cc] p-4 shadow-2xl sm:p-6"
            style={{ scrollbarWidth: "none" }}
          >
            <h2 className="font-display text-xl font-bold tracking-wide text-charcoal uppercase">
              Delete Event
            </h2>
            <p className="mt-3 text-cocoa">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-charcoal">
                {deletingEvent.title}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && (
              <p role="alert" className="mt-3 font-medium text-stamp">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingEvent(null)}
                disabled={deleteLoading}
                className={`${secondaryBtn} ${focusRing}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteEvent}
                disabled={deleteLoading}
                className={`${primaryBtn} ${focusRing}`}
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
