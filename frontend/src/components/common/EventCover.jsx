import TicketIcon from "./TicketIcon";

/**
 * Event image, or a paper-textured placeholder when the event has no image.
 * The placeholder intentionally contains no text so it never duplicates
 * event details on the page.
 */
function EventCover({ event, className = "h-48 w-full" }) {
  if (event?.images?.length > 0) {
    return (
      <img
        src={event.images[0].url}
        alt={event.title}
        className={`${className} object-cover`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${className} flex items-center justify-center bg-linear-to-br from-kraft to-kraft-dark text-parchment/80`}
    >
      <TicketIcon className="h-14 w-14" />
    </div>
  );
}

export default EventCover;
