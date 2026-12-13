import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./SideBar";
import { logout } from "../../redux/authSlice";
import { useDispatch } from "react-redux";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false); // desktop: icon-only
  const [mobileOpen, setMobileOpen] = useState(false); // mobile: drawer
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Close the mobile drawer after navigating.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <div className="tk-page min-h-screen">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-charcoal/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Floating menu button (mobile only, so no topbar is needed) */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="fixed left-4 top-4 z-20 rounded-md bg-charcoal p-2.5 text-parchment shadow-lg
          transition-colors duration-200 hover:bg-stamp lg:hidden
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp"
      >
        <Menu size={20} />
      </button>

      <main
        className={`min-h-screen pt-16 transition-[margin] duration-300 ease-in-out lg:pt-0
          ${collapsed ? "lg:ml-20" : "lg:ml-64"}`}
      >
        <div className="mx-auto w-full max-w-7xl p-3 sm:p-6 lg:p-8">
          {/* The "sheet of paper" every admin page is printed on */}
          <div className="rounded-lg border border-kraft-dark/30 bg-parchment/80 p-4 shadow-lg sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
