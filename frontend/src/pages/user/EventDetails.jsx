import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import EventCover from "../../components/common/EventCover";

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);

        const data =
          response.data?.data?.event ??
          response.data?.data ??
          response.data?.event;

        setEvent(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch event details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const availableSeats = event?.availableTickets ?? 0;
  const totalPrice = quantity * (event?.ticketPrice ?? 0);

  const handleBooking = async () => {
    setBookingLoading(true);
    setBookingMessage("");
    setError("");

    try {
      const response = await api.post(`/events/${id}/book`, {
        tickets: quantity,
      });

      setBookingMessage(response.data?.message || "Booking confirmed");

      setEvent((prev) => ({
        ...prev,
        availableTickets: prev.availableTickets - quantity,
      }));

      setQuantity(1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking failed. Please try again.",
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const changeQuantity = (next) => {
    setQuantity(next);
    setBookingMessage("");
    setError("");
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-sepia">Loading event details...</div>
    );
  }

  if (error && !event) {
    return (
      <div className="p-6 text-center font-medium text-stamp">{error}</div>
    );
  }

  if (!event) {
    return (
      <div className="p-6 text-center font-medium text-stamp">
        Event not found
      </div>
    );
  }

  const soldOut = availableSeats <= 0;

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/events"
          className="mb-4 inline-block text-sm font-semibold text-stamp hover:text-stamp-dark"
        >
          ← Back to all events
        </Link>

        {/* Hero ticket */}
        <section className="tk-ticket-wrap">
          <div className="tk-ticket grid overflow-hidden md:grid-cols-[1fr_340px]">
            <div className="px-6 py-8 sm:px-10 sm:py-10">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="tk-stamp text-sm text-stamp capitalize">
                  {event.category}
                </span>
                {soldOut && (
                  <span className="tk-stamp text-sm text-cocoa">Sold out</span>
                )}
              </div>

              <h1 className="mb-6 font-display text-4xl leading-tight font-bold tracking-wide text-charcoal uppercase sm:text-5xl">
                {event.title}
              </h1>

              <div className="space-y-2 text-cocoa">
                <p>Event Code: {event.eventCode}</p>
                <p>Venue: {event.venue}</p>
                <p>Category: {event.category}</p>
                <p>
                  Date:{" "}
                  {event.eventDate
                    ? new Date(event.eventDate).toLocaleString()
                    : "Not available"}
                </p>
                <p className="pt-2 font-display text-2xl font-semibold text-stamp">
                  Ticket Price: ₹{event.ticketPrice}
                </p>
                <p>Available Seats: {availableSeats}</p>
              </div>

              {event.description && (
                <p className="mt-6 max-w-2xl border-t border-dashed border-cocoa/30 pt-5 text-sepia">
                  {event.description}
                </p>
              )}
            </div>

            <div className="border-t-2 border-dashed border-cocoa/30 p-4 md:border-t-0 md:border-l-2 md:p-5">
              <div className="overflow-hidden rounded-md">
                <EventCover event={event} className="h-56 w-full md:h-64" />
              </div>
              <div
                aria-hidden="true"
                className="tk-barcode mt-4 h-10 w-full opacity-80"
              />
            </div>
          </div>
        </section>

        {/* Booking panel */}
        <section className="tk-paper tk-tape mx-auto mt-10 max-w-xl rounded-md p-6 pt-8 sm:p-8">
          <h2 className="mb-5 font-display text-2xl font-semibold tracking-wide text-charcoal uppercase">
            Secure your entry pass
          </h2>

          <label
            htmlFor="ticketQuantity"
            className="mb-2 block text-sm font-semibold"
          >
            Number of Tickets
          </label>

          <div className="flex items-stretch gap-2">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => changeQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-12 rounded-md border border-kraft-dark/60 bg-parchment text-xl font-bold text-cocoa transition hover:border-stamp disabled:cursor-not-allowed disabled:opacity-40"
            >
              −
            </button>

            <input
              id="ticketQuantity"
              type="number"
              min="1"
              max={availableSeats}
              value={quantity}
              onChange={(e) =>
                changeQuantity(Math.max(1, Number(e.target.value)))
              }
              className="tk-num min-w-0 flex-1 rounded-md border border-kraft-dark/60 bg-parchment p-3 text-center text-lg font-semibold text-cocoa outline-none focus:border-stamp focus:ring-2 focus:ring-stamp/20"
            />

            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => changeQuantity(quantity + 1)}
              disabled={quantity >= availableSeats}
              className="w-12 rounded-md border border-kraft-dark/60 bg-parchment text-xl font-bold text-cocoa transition hover:border-stamp disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>

          <div className="my-5 border-y border-dashed border-cocoa/30 py-4">
            <p className="font-display text-3xl font-semibold text-stamp">
              Total: ₹{totalPrice}
            </p>
          </div>

          {bookingMessage && (
            <p role="status" className="mb-3 font-medium text-confirmed">
              {bookingMessage}
            </p>
          )}

          {error && (
            <p role="alert" className="mb-3 font-medium text-stamp">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleBooking}
            disabled={
              bookingLoading ||
              availableSeats <= 0 ||
              quantity < 1 ||
              quantity > availableSeats
            }
            className="w-full rounded-md bg-stamp px-6 py-3.5 font-display text-lg tracking-wider text-parchment uppercase transition hover:bg-stamp-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bookingLoading ? "Booking..." : "Book Tickets"}
          </button>
        </section>
      </div>
    </div>
  );
}

export default EventDetails;
