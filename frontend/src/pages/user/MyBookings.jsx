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
    return <div className="p-6">Loading bookings...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-3xl font-bold">My Bookings</h1>

      {error && <p className="mb-4 text-danger">{error}</p>}

      {bookings.length === 0 ? (
        <p className="text-muted">No bookings found</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="rounded-xl border border-muted bg-ink p-5"
            >
              <h2 className="mb-3 text-xl font-semibold text-lime">
                {booking.event?.title}
              </h2>

              <div className="space-y-2 text-muted">
                <p>Event Code: {booking.event?.eventCode}</p>
                <p>Venue: {booking.event?.venue}</p>
                <p>Tickets: {booking.tickets}</p>
                <p>Total Price: ₹{booking.totalPrice}</p>
                <p>
                  Status:{" "}
                  <span
                    className={
                      booking.status === "confirmed"
                        ? "text-success"
                        : "text-danger"
                    }
                  >
                    {booking.status}
                  </span>
                </p>
              </div>

              {booking.status === "confirmed" && (
                <button
                  type="button"
                  onClick={() => handleCancel(booking._id)}
                  className="mt-4 rounded-lg bg-danger px-5 py-2 font-semibold text-white"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
