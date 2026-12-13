import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import EventCover from "../../components/common/EventCover";

const perks = [
  "Book in a few clicks",
  "Digital tickets for every booking",
  "Easy cancellations",
  "Concerts, workshops, conferences and more",
];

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
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Hero ticket */}
        <section className="tk-ticket-wrap">
          <div className="tk-ticket relative grid overflow-hidden md:grid-cols-[1fr_auto]">
            <div className="px-6 py-10 sm:px-10 sm:py-14">
              <span className="tk-stamp mb-5 text-sm text-stamp">
                All access
              </span>
              <h1 className="font-display text-4xl leading-tight font-bold tracking-wide text-charcoal uppercase sm:text-6xl">
                Find your next event
              </h1>
              <p className="mt-4 max-w-xl text-lg text-sepia">
                Browse concerts, workshops, conferences and more. Book your
                tickets in a few clicks.
              </p>
              <Link
                to="/events"
                className="mt-8 inline-block rounded-md bg-charcoal px-7 py-3 font-display text-lg tracking-wider text-parchment uppercase transition hover:bg-stamp"
              >
                Browse Events →
              </Link>
            </div>

            {/* Stub */}
            <div
              aria-hidden="true"
              className="flex items-center justify-center gap-6 border-t-2 border-dashed border-cocoa/30 px-8 py-6 md:w-64 md:flex-col md:border-t-0 md:border-l-2"
            >
              <p className="font-display text-3xl tracking-[0.2em] text-stamp uppercase">
                Admit one
              </p>
              <div className="tk-barcode h-16 w-36 md:h-24 md:w-40" />
            </div>
          </div>
        </section>

        {/* Perks strip */}
        <ul className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm font-medium text-sepia">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2">
              <span aria-hidden="true" className="text-stamp">
                ✦
              </span>
              {perk}
            </li>
          ))}
        </ul>

        {/* Upcoming events */}
        <section className="mt-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold tracking-wide text-charcoal uppercase">
              Upcoming Events
            </h2>
            <Link
              to="/events"
              className="font-semibold text-stamp underline-offset-4 hover:text-stamp-dark hover:underline"
            >
              View all
            </Link>
          </div>

          {loading && (
            <p className="py-8 text-center text-sepia">Loading events...</p>
          )}

          {error && (
            <p className="py-8 text-center font-medium text-stamp">{error}</p>
          )}

          {!loading && !error && events.length === 0 && (
            <p className="py-8 text-center text-sepia">No upcoming events</p>
          )}

          {!loading && !error && events.length > 0 && (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="tk-paper tk-tape flex flex-col rounded-sm p-3 pt-4 transition hover:-translate-y-1"
                >
                  <div className="overflow-hidden rounded-sm">
                    <EventCover event={event} className="h-48 w-full" />
                  </div>

                  <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                    <h3 className="mb-1 text-xl font-bold text-charcoal">
                      {event.title}
                    </h3>

                    <p className="text-sm text-sepia">{event.venue}</p>

                    <p className="mb-4 text-sm text-sepia italic">
                      {new Date(event.eventDate).toLocaleDateString()}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3">
                      <p className="font-display text-2xl font-semibold text-stamp">
                        ₹{event.ticketPrice}
                      </p>

                      <Link
                        to={`/events/${event._id}`}
                        className="rounded-md bg-stamp px-4 py-2 text-sm font-semibold text-parchment transition hover:bg-stamp-dark"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Home;
