import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/authSlice";
import TicketIcon from "../../components/common/TicketIcon";

const navItems = [
  { to: "/home", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/bookings", label: "My Bookings" },
];

function UserLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition md:py-1.5 ${
      isActive
        ? "bg-white/10 text-kraft"
        : "text-white/80 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <div className="tk-page flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 bg-charcoal text-white shadow-md">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <Link
            to="/home"
            className="flex items-center gap-2 font-display text-2xl font-semibold tracking-wide text-parchment"
          >
            <TicketIcon className="h-7 w-7 -rotate-12 text-kraft" />
            Eventify
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-md border border-white/20 p-2 text-white md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>

          <div
            className={`${
              menuOpen ? "flex" : "hidden"
            } w-full flex-col gap-1 md:flex md:w-auto md:flex-row md:items-center md:gap-2`}
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 rounded-md bg-parchment px-4 py-2 text-sm font-semibold text-charcoal transition hover:bg-kraft md:mt-0 md:ml-2 md:py-1.5"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-kraft-dark/40 px-4 py-6 text-center text-sm text-sepia">
        © {new Date().getFullYear()} Eventify. All rights reserved.
      </footer>
    </div>
  );
}

export default UserLayout;
