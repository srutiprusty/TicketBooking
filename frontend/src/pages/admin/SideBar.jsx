import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  LogOut,
  Ticket,
  ChevronsLeft,
  ChevronsRight,
  X,
} from "lucide-react";

const APP_NAME = "Tour Control";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Manage Events", to: "/admin/events", icon: CalendarDays },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp";

// Shared by every nav link and footer button
const itemBase = `items-center gap-3 rounded-md border-l-4 px-3 py-2.5 text-sm font-semibold transition-colors duration-200 ${focusRing}`;
const itemIdle =
  "border-transparent text-cocoa hover:bg-kraft/50 hover:text-charcoal";
const itemActive =
  "border-stamp bg-kraft/60 text-charcoal shadow-sm ring-1 ring-kraft-dark/30";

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
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-linear-to-b from-[#faf3e3] to-[#f1e5ca] text-cocoa shadow-xl transition-all duration-300 ease-in-out ${
        collapsed ? "lg:w-20" : "lg:w-64"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
    >
      {/* Notebook rings */}
      <span
        aria-hidden="true"
        className="tk-spiral absolute inset-y-0 right-0 w-5 opacity-80"
      />

      {/* Brand */}
      <div
        className={`flex h-16 shrink-0 items-center justify-between border-b border-kraft-dark/40 pr-7 pl-5 ${center}`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-charcoal text-kraft">
            <Ticket size={20} strokeWidth={2.25} />
          </span>
          <span className={`tk-stamp truncate text-base text-charcoal ${hide}`}>
            {APP_NAME}
          </span>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className={`rounded-md p-2 text-cocoa transition-colors duration-200 hover:bg-kraft/50 lg:hidden ${focusRing}`}
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto py-4 pr-7 pl-3">
        {NAV_ITEMS.map(({ label, to, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex ${item} ${isActive ? itemActive : itemIdle}`
            }
          >
            {itemContent(icon, label)}
          </NavLink>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="shrink-0 space-y-1 border-t border-kraft-dark/40 py-4 pr-7 pl-3">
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
          className={`flex w-full ${item} border-transparent text-cocoa hover:bg-stamp/10 hover:text-stamp`}
        >
          {itemContent(LogOut, "Logout")}
        </button>
      </div>
    </aside>
  );
}
