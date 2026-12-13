import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  LogOut,
  Ticket,
  ChevronsLeft,
  ChevronsRight,
  X,
} from "lucide-react";

const APP_NAME = "TicketHub";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Manage Events", to: "/admin/events", icon: CalendarDays },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime";

// Shared by every nav link and footer button
const itemBase = `items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${focusRing}`;
const itemIdle = "text-muted hover:bg-deep hover:text-white";

export default function Sidebar({
  collapsed, // desktop icon-only mode
  onToggle, // toggle desktop collapse
  mobileOpen, // mobile drawer visibility
  onCloseMobile, // close the mobile drawer
  onLogout, // logout handler
}) {
  // Labels hide only on lg+ when collapsed; the mobile drawer is always full width.
  const hide = collapsed ? "lg:hidden" : "";
  const center = collapsed ? "lg:justify-center lg:px-0" : "";
  const item = `${itemBase} ${center}`;

  const CollapseIcon = collapsed ? ChevronsRight : ChevronsLeft;
  const collapseLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  // Icon + label, used by every nav link and footer button
  const itemContent = (Icon, label) => (
    <>
      <Icon size={20} className="shrink-0" />
      <span className={`truncate ${hide}`}>{label}</span>
    </>
  );

  return (
    <aside
      aria-label="Admin navigation"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink text-white shadow-xl transition-all duration-300 ease-in-out ${
        collapsed ? "lg:w-20" : "lg:w-64"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
    >
      {/* Brand */}
      <div
        className={`flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5 ${center}`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime text-ink">
            <Ticket size={20} strokeWidth={2.25} />
          </span>
          <span
            className={`truncate text-lg font-semibold tracking-tight ${hide}`}
          >
            {APP_NAME}
          </span>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className={`rounded-lg p-2 text-muted transition-colors duration-200 hover:bg-deep hover:text-white lg:hidden ${focusRing}`}
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ label, to, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex ${item} ${
                isActive ? "bg-lime text-ink shadow-sm" : itemIdle
              }`
            }
          >
            {itemContent(icon, label)}
          </NavLink>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="shrink-0 space-y-1 border-t border-white/10 px-3 py-4">
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapseLabel}
          title={collapsed ? collapseLabel : undefined}
          className={`hidden w-full lg:flex ${item} ${itemIdle}`}
        >
          {itemContent(CollapseIcon, "Collapse")}
        </button>

        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
          className={`flex w-full ${item} text-muted hover:bg-danger/15 hover:text-danger`}
        >
          {itemContent(LogOut, "Logout")}
        </button>
      </div>
    </aside>
  );
}
