import { Link } from "react-router-dom";
import TicketIcon from "./TicketIcon";

/**
 * Shared paper-ticket frame for the Login and Register pages.
 * Purely presentational: forms and logic stay in the pages.
 */
function AuthShell({
  badge,
  title,
  subtitle,
  variant = "paper",
  children,
  footer,
}) {
  return (
    <div className="tk-page flex min-h-screen flex-col">
      <header className="bg-charcoal text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-2xl font-semibold tracking-wide text-parchment"
          >
            <TicketIcon className="h-7 w-7 -rotate-12 text-kraft" />
            Eventify
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="tk-ticket-wrap w-full max-w-md">
          <div
            className={`tk-ticket ${
              variant === "kraft" ? "tk-ticket-kraft" : ""
            } px-6 py-9 sm:px-10 sm:py-11`}
          >
            <div className="text-center">
              <span className="tk-stamp mb-4 text-xs text-stamp sm:text-sm">
                {badge}
              </span>
              <h1 className="font-display text-4xl font-bold tracking-wide text-charcoal uppercase sm:text-5xl">
                {title}
              </h1>
              <p className="mt-2 mb-6 text-sm text-sepia sm:text-base">
                {subtitle}
              </p>
            </div>

            <div className="border-t-2 border-dashed border-cocoa/30 pt-6">
              {children}
            </div>

            {footer && (
              <p className="mt-6 border-t-2 border-dashed border-cocoa/30 pt-5 text-center text-sm text-sepia">
                {footer}
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AuthShell;
