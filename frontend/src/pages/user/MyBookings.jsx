import { useEffect, useState } from "react";
import api from "../../services/api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/me");
      setBookings(response.data?.data?.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await api.post(`/bookings/${bookingId}/cancel`);

      const updatedBooking = response.data?.data?.booking;

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === bookingId
            ? { ...booking, ...updatedBooking }
            : booking,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking");
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-sepia">Loading bookings...</div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold tracking-wide text-charcoal uppercase sm:text-5xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sepia">Your tickets, all in one place.</p>
        </div>

        {error && (
          <p role="alert" className="mb-4 font-medium text-stamp">
            {error}
          </p>
        )}

        {bookings.length === 0 ? (
          <p className="tk-paper rounded-md py-12 text-center text-sepia">
            No bookings found
          </p>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const confirmed = booking.status === "confirmed";

              return (
                <div key={booking._id} className="tk-ticket-wrap">
                  <article
                    className={`tk-ticket grid md:grid-cols-[1fr_190px] ${
                      confirmed ? "" : "tk-ticket-kraft opacity-80"
                    }`}
                  >
                    <div className="px-6 py-6 sm:px-8">
                      <h2 className="mb-4 font-display text-2xl font-semibold tracking-wide text-charcoal uppercase">
                        {booking.event?.title}
                      </h2>

                      <div className="space-y-1.5 text-cocoa">
                        <p>Event Code: {booking.event?.eventCode}</p>
                        <p>Venue: {booking.event?.venue}</p>
                        {booking.event?.eventDate && (
                          <p>
                            Date:{" "}
                            {new Date(booking.event.eventDate).toLocaleString()}
                          </p>
                        )}
                        <p>Tickets: {booking.tickets}</p>
                        <p className="font-semibold text-stamp">
                          Total Price: ₹{booking.totalPrice}
                        </p>
                        <p>
                          Status:{" "}
                          <span
                            className={`tk-stamp ml-1 text-sm ${
                              confirmed ? "text-confirmed" : "text-stamp"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-4 border-t-2 border-dashed border-cocoa/30 px-5 py-5 md:border-t-0 md:border-l-2">
                      <div
                        aria-hidden="true"
                        className="tk-barcode h-14 w-full max-w-40"
                      />

                      {confirmed && (
                        <button
                          type="button"
                          onClick={() => handleCancel(booking._id)}
                          className="w-full max-w-40 rounded-md border-2 border-stamp px-4 py-2 text-sm font-semibold text-stamp transition hover:bg-stamp hover:text-parchment"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
