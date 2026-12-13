import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import EventCover from "../../components/common/EventCover";

const categories = [
  { value: "workshop", label: "Workshop" },
  { value: "concert", label: "Concert" },
  { value: "conference", label: "Conference" },
  { value: "sports", label: "Sports" },
  { value: "other", label: "Other" },
];

const fieldClass =
  "w-full rounded-md border border-kraft-dark/60 bg-parchment px-4 py-3 text-cocoa placeholder:text-sepia/70 outline-none focus:border-stamp focus:ring-2 focus:ring-stamp/20";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await api.get("/events");

        const list = response.data?.data?.events ?? response.data?.data ?? [];
        setEvents(Array.isArray(list) ? list : []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title?.toLowerCase().includes(search.toLowerCase()) ||
      event.venue?.toLowerCase().includes(search.toLowerCase()) ||
      event.eventCode?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = category === "all" || event.category === category;

    return matchesSearch && matchesCategory;
  });

  const countFor = (value) =>
    events.filter((event) => event.category === value).length;

  if (loading) {
    return (
      <div className="py-16 text-center text-sepia">Loading events...</div>
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center font-medium text-stamp">{error}</div>
    );
  }

  const pillClass = (active) =>
    `rounded-full border px-4 py-1.5 text-sm font-medium transition ${
      active
        ? "border-charcoal bg-charcoal text-parchment"
        : "border-kraft-dark/60 bg-parchment text-cocoa hover:border-stamp hover:text-stamp"
    }`;

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Header + filters */}
        <section className="tk-paper rounded-md p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-display text-4xl font-bold tracking-wide text-charcoal uppercase sm:text-5xl">
              Explore Events
            </h1>
            <span className="tk-stamp text-sm text-cocoa">
              {filteredEvents.length} found
            </span>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${fieldClass} md:flex-1`}
            />

            <select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`${fieldClass} md:w-56`}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={pillClass(category === "all")}
            >
              All ({events.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={pillClass(category === c.value)}
              >
                {c.label} ({countFor(c.value)})
              </button>
            ))}
          </div>
        </section>

        {/* Results */}
        {filteredEvents.length === 0 ? (
          <p className="py-16 text-center text-sepia">No events available</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const available = event.availableTickets ?? event.totalTickets;
              const soldOut = available === 0;
              const sellingFast =
                !soldOut &&
                event.totalTickets > 0 &&
                available / event.totalTickets <= 0.2;

              return (
                <article
                  key={event._id}
                  className="tk-paper tk-tape relative flex flex-col rounded-sm p-3 pt-4 transition hover:-translate-y-1"
                >
                  <div className="relative overflow-hidden rounded-sm">
                    <EventCover event={event} className="h-48 w-full" />
                  </div>

                  {(soldOut || sellingFast) && (
                    <span className="tk-stamp absolute top-44 right-5 bg-parchment text-xs text-stamp">
                      {soldOut ? "Sold out" : "Selling fast"}
                    </span>
                  )}

                  <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                    <h2 className="mb-1 text-xl font-bold text-charcoal">
                      {event.title}
                    </h2>

                    <p className="mb-3 line-clamp-2 text-sm text-sepia">
                      {event.description}
                    </p>

                    <div className="mb-4 space-y-1 text-sm">
                      <p>Venue: {event.venue}</p>
                      <p className="capitalize">Category: {event.category}</p>
                      <p>Date: {new Date(event.eventDate).toLocaleString()}</p>
                      <p className="font-semibold text-stamp">
                        Ticket Price: ₹{event.ticketPrice}
                      </p>
                      <p>Available Tickets: {available}</p>
                    </div>

                    <Link
                      to={`/events/${event._id}`}
                      className="mt-auto inline-block rounded-md bg-stamp px-5 py-2.5 text-center font-semibold text-parchment transition hover:bg-stamp-dark"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
