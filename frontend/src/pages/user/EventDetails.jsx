import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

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

  if (loading) {
    return <div className="p-6">Loading event details...</div>;
  }

  if (error && !event) {
    return <div className="p-6 text-danger">{error}</div>;
  }

  if (!event) {
    return <div className="p-6 text-danger">Event not found</div>;
  }

  return (
    <div className="p-6">
      <div className="mx-auto max-w-4xl rounded-xl border border-muted bg-ink p-6">
        {event.images?.length > 0 && (
          <img
            src={event.images[0].url}
            alt={event.title}
            className="mb-6 h-64 w-full rounded-lg object-cover"
          />
        )}

        <h1 className="mb-4 text-3xl font-bold">{event.title}</h1>

        <div className="space-y-3 text-muted">
          <p>Event Code: {event.eventCode}</p>
          <p>Venue: {event.venue}</p>
          <p>Category: {event.category}</p>
          <p>
            Date:{" "}
            {event.eventDate
              ? new Date(event.eventDate).toLocaleString()
              : "Not available"}
          </p>
          <p className="text-lg font-semibold text-lime">
            Ticket Price: ₹{event.ticketPrice}
          </p>
          <p>Available Seats: {availableSeats}</p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="ticketQuantity" className="mb-2 block">
              Number of Tickets
            </label>

            <input
              id="ticketQuantity"
              type="number"
              min="1"
              max={availableSeats}
              value={quantity}
              onChange={(e) => {
                setQuantity(Math.max(1, Number(e.target.value)));
                setBookingMessage("");
                setError("");
              }}
              className="w-full rounded-lg border border-muted bg-deep p-3 text-white"
            />
          </div>

          <p className="text-lg font-semibold text-lime">
            Total: ₹{totalPrice}
          </p>

          {bookingMessage && <p className="text-success">{bookingMessage}</p>}

          {error && <p className="text-danger">{error}</p>}

          <button
            type="button"
            onClick={handleBooking}
            disabled={
              bookingLoading ||
              availableSeats <= 0 ||
              quantity < 1 ||
              quantity > availableSeats
            }
            className="rounded-lg bg-lime px-6 py-3 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bookingLoading ? "Booking..." : "Book Tickets"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
