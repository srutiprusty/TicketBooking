import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, IndianRupee, Ticket, Users } from "lucide-react";
import api from "../../services/api";

const headingClass =
  "font-display text-3xl font-bold tracking-wide text-charcoal uppercase sm:text-4xl";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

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
        <h1 className={headingClass}>Admin Dashboard</h1>
        <p className="mt-4 text-sepia">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className={headingClass}>Admin Dashboard</h1>
        <p role="alert" className="mt-6 font-medium text-stamp">
          {error}
        </p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Events",
      value: stats.totalEvents,
      note: "On the roster",
      icon: CalendarDays,
    },
    {
      label: "Total Users",
      value: stats.totalUsers,
      note: "Registered accounts",
      icon: Users,
    },
    {
      label: "Total Bookings",
      value: stats.totalBookings,
      note: "Tickets booked",
      icon: Ticket,
    },
    {
      label: "Total Revenue",
      value: `₹${Number(stats.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      note: "Across all bookings",
      icon: IndianRupee,
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className={headingClass}>Admin Dashboard</h1>
            <span className="tk-stamp text-xs text-cocoa">
              Live control room
            </span>
          </div>
          <p className="mt-1 text-sm text-sepia">Admin / Overview</p>
        </div>

        <Link
          to="/admin/events"
          className="inline-flex items-center justify-center rounded-md bg-stamp px-5 py-2.5 font-display tracking-wider text-parchment uppercase transition hover:bg-stamp-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp focus-visible:ring-offset-2"
        >
          Manage Events
        </Link>
      </div>

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="tk-ticket-wrap">
            <div className="tk-ticket px-7 py-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-sm tracking-wider text-sepia uppercase">
                  {label}
                </p>
                <Icon
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-cocoa/70"
                />
              </div>
              <p className="mt-2 font-display text-3xl font-bold break-words text-charcoal">
                {value}
              </p>
              <p className="mt-1 text-xs text-sepia">{note}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Events */}
      <section className="mt-8 rounded-lg border border-kraft-dark/40 bg-linear-to-b from-[#fffaf0] to-[#f7ecd3] p-4 shadow-md sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold tracking-wide text-charcoal uppercase">
            Recent Events
          </h2>
          <Link
            to="/admin/events"
            className="text-sm font-semibold text-stamp underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp"
          >
            View full roster
          </Link>
        </div>

        {events.length === 0 ? (
          <p className="rounded-md border border-dashed border-kraft-dark/60 px-4 py-8 text-center text-sepia">
            No events found
          </p>
        ) : (
          <div className="overflow-x-auto rounded-md border border-kraft-dark/40 bg-parchment">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-kraft/60 font-display tracking-wider text-charcoal uppercase">
                <tr>
                  <th className="p-3">Event Name</th>
                  <th className="p-3">Venue</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>

              <tbody className="text-cocoa">
                {events.map((event) => (
                  <tr
                    key={event._id}
                    className="border-t border-kraft-dark/30 transition-colors hover:bg-kraft/20"
                  >
                    <td className="p-3 font-semibold text-charcoal">
                      {event.title}
                    </td>
                    <td className="p-3">{event.venue || "-"}</td>
                    <td className="p-3 capitalize">{event.category || "-"}</td>
                    <td className="p-3 whitespace-nowrap">
                      {formatDate(event.eventDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
