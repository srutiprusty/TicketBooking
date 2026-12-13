import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const response = await api.get("/events/dashboard-stats");

        const { stats, recentEvents } = response.data.data;
        setStats(stats);
        setEvents(recentEvents);
        setError("");
      } catch (err) {
        setError("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div>
        {" "}
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="mt-4 text-muted">Loading dashboard...</p>{" "}
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {" "}
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p role="alert" className="mt-6 text-danger">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-deep p-6 text-white">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        <Link
          to="/admin/events"
          className="rounded-lg bg-lime px-5 py-2 font-semibold text-ink"
        >
          Manage Events
        </Link>
      </div>

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-moss p-6">
          <p className="text-muted">Total Events</p>
          <h2 className="mt-3 text-3xl font-bold">{stats.totalEvents}</h2>
        </div>

        <div className="rounded-xl bg-moss p-6">
          <p className="text-muted">Total Users</p>
          <h2 className="mt-3 text-3xl font-bold">{stats.totalUsers}</h2>
        </div>

        <div className="rounded-xl bg-moss p-6">
          <p className="text-muted">Total Bookings</p>
          <h2 className="mt-3 text-3xl font-bold">{stats.totalBookings}</h2>
        </div>

        <div className="rounded-xl bg-moss p-6">
          <p className="text-muted">Total Revenue</p>
          <h2 className="mt-3 text-3xl font-bold">
            ₹{stats.totalRevenue.toLocaleString("en-IN")}
          </h2>
        </div>
      </div>

      {/* Recent Events */}
      <div className="mt-8 rounded-xl bg-moss p-6">
        <h2 className="mb-5 text-xl font-bold">Recent Events</h2>

        {events.length === 0 ? (
          <p className="text-muted">No events found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-ink">
                <tr>
                  <th className="p-3">Event Name</th>
                  <th className="p-3">Venue</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr key={event._id} className="border-t border-ink">
                    <td className="p-3">{event.title}</td>
                    <td className="p-3">{event.venue || "-"}</td>
                    <td className="p-3">{event.category || "-"}</td>
                    <td className="p-3">
                      {event.eventDate
                        ? new Date(event.eventDate).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
