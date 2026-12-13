import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/events");

        const list = response.data?.data?.events ?? response.data?.data ?? [];

        // The API returns upcoming events sorted by date, so take the first three
        setEvents(Array.isArray(list) ? list.slice(0, 3) : []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Hero */}
        <section className="rounded-2xl border border-moss bg-ink px-6 py-12 text-center sm:py-16">
          <h1 className="text-3xl font-bold text-glow sm:text-5xl">
            Find your next event
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted">
            Browse concerts, workshops, conferences and more. Book your tickets
            in a few clicks.
          </p>
          <Link
            to="/events"
            className="mt-8 inline-block rounded-lg bg-lime px-6 py-3 font-semibold text-deep transition hover:bg-glow"
          >
            Browse Events
          </Link>
        </section>

        {/* Upcoming events */}
        <section className="mt-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Upcoming Events</h2>
            <Link to="/events" className="text-lime hover:text-glow">
              View all
            </Link>
          </div>

          {loading && (
            <p className="py-8 text-center text-muted">Loading events...</p>
          )}

          {error && <p className="py-8 text-center text-danger">{error}</p>}

          {!loading && !error && events.length === 0 && (
            <p className="py-8 text-center text-muted">No upcoming events</p>
          )}

          {!loading && !error && events.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="overflow-hidden rounded-xl border border-moss bg-ink transition hover:border-lime"
                >
                  {event.images?.length > 0 && (
                    <img
                      src={event.images[0].url}
                      alt={event.title}
                      className="h-48 w-full object-cover"
                    />
                  )}

                  <div className="p-5">
                    <h3 className="mb-2 text-xl font-semibold">
                      {event.title}
                    </h3>

                    <p className="mb-1 text-sm text-muted">{event.venue}</p>

                    <p className="mb-1 text-sm text-muted">
                      {new Date(event.eventDate).toLocaleDateString()}
                    </p>

                    <p className="mb-4 text-sm font-semibold text-lime">
                      ₹{event.ticketPrice}
                    </p>

                    <Link
                      to={`/events/${event._id}`}
                      className="inline-block rounded-lg bg-lime px-5 py-2 font-semibold text-deep transition hover:bg-glow"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Home;
