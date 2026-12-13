import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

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

  if (loading) {
    return (
      <div className="text-center py-12 text-muted">Loading events...</div>
    );
  }

  if (error) {
    return <div className="text-center py-12 text-danger">{error}</div>;
  }

  return (
    <div className="px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Explore Events</h1>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-ink border border-moss rounded-lg px-4 py-3 text-white outline-none focus:border-lime"
          />

          <select
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-ink border border-moss rounded-lg px-4 py-3 text-white outline-none focus:border-lime"
          >
            <option value="all">All Categories</option>
            <option value="workshop">Workshop</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="other">Other</option>
          </select>
        </div>

        {filteredEvents.length === 0 ? (
          <p className="text-center text-muted py-12">No events available</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div
                key={event._id}
                className="bg-ink border border-moss rounded-xl overflow-hidden hover:border-lime transition"
              >
                {event.images?.length > 0 && (
                  <img
                    src={event.images[0].url}
                    alt={event.title}
                    className="w-full h-48 object-cover"
                  />
                )}

                <div className="p-5">
                  <h2 className="text-xl font-semibold mb-2">{event.title}</h2>

                  <p className="text-muted text-sm mb-2">{event.description}</p>

                  <p className="text-sm mb-2">Venue: {event.venue}</p>

                  <p className="text-sm mb-2">Category: {event.category}</p>

                  <p className="text-sm mb-2">
                    Date: {new Date(event.eventDate).toLocaleString()}
                  </p>

                  <p className="text-sm mb-2">
                    Ticket Price: ₹{event.ticketPrice}
                  </p>

                  <p className="text-sm mb-4">
                    Available Tickets:{" "}
                    {event.availableTickets ?? event.totalTickets}
                  </p>

                  <Link
                    to={`/events/${event._id}`}
                    className="inline-block bg-lime text-deep font-semibold px-5 py-2 rounded-lg hover:bg-glow transition"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
