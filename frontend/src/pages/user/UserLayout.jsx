import { Link, Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/authSlice";

function UserLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-deep text-white">
      <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-muted bg-ink px-6 py-4">
        <Link to="/home" className="text-2xl font-bold text-lime">
          Eventify
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <Link to="/home" className="hover:text-lime">
            Home
          </Link>

          <Link to="/events" className="hover:text-lime">
            Events
          </Link>

          <Link to="/bookings" className="hover:text-lime">
            My Bookings
          </Link>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-danger px-4 py-2 font-semibold text-white"
          >
            Logout
          </button>
        </div>
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default UserLayout;
