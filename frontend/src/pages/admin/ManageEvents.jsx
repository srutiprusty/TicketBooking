import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  CalendarX,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  FilterX,
  ImageOff,
  Pencil,
  Trash2,
  Armchair,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";
import api from "../../services/api";
// ASSUMPTION: location of your existing AddEvent component.
import AddEvent from "../../components/admin/AddEvent";

/* ------------------------------------------------------------------ */
/* API (ASSUMPTION: adjust paths/verbs to match your events router)    */
/* ------------------------------------------------------------------ */
const EVENTS_URL = "/events";
// searchEvents with no query returns ALL events (past and upcoming).
const fetchEvents = async () =>
  (await api.get(`${EVENTS_URL}/search`)).data.data.events;
const updateEvent = async (id, formData) =>
  (await api.put(`${EVENTS_URL}/${id}`, formData)).data.data.event;
const removeEvent = async (id) =>
  (await api.delete(`${EVENTS_URL}/${id}`)).data;
// Controller needs `seats` as an integer >= 1 in a JSON body.
const addSeats = async (id, seats) =>
  (await api.patch(`${EVENTS_URL}/${id}/seats`, { seats })).data.data.event;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const formatTime = (d) =>
  new Date(d).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
const formatPrice = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n ?? 0);
const toDateTimeLocal = (d) => {
  const date = new Date(d);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
const errorMessage = (err, fallback) =>
  err?.response?.data?.message || fallback;

// The Event model has no status field, so status is derived.
const STATUSES = ["Upcoming", "Sold out", "Past"];
const getStatus = (e) => {
  if (new Date(e.eventDate) < new Date()) return "Past";
  if (e.availableTickets <= 0) return "Sold out";
  return "Upcoming";
};
const STATUS_STYLES = {
  Upcoming: "bg-success/15 text-success",
  "Sold out": "bg-danger/10 text-danger",
  Past: "bg-muted/20 text-ink/60",
};

const inputClass =
  "w-full rounded-xl border border-muted/40 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted " +
  "transition-colors duration-200 hover:border-moss/60 focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/25";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-sm " +
  "transition-colors duration-200 hover:bg-deep disabled:cursor-not-allowed disabled:opacity-60 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2";
const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-muted/40 bg-white px-4 py-2.5 text-sm font-medium text-ink " +
  "transition-colors duration-200 hover:bg-muted/10 disabled:cursor-not-allowed disabled:opacity-60 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss";
const dangerBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2.5 text-sm font-medium text-white shadow-sm " +
  "transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2";

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
const SIZES = { md: "max-w-md", lg: "max-w-2xl", xl: "max-w-3xl" };

function Modal({ title, onClose, size = "lg", children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    // z-50 sits above the admin sidebar (z-40)
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-[92vh] w-full ${SIZES[size]} flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl`}
      >
        <div className="flex items-center justify-between border-b border-muted/30 px-5 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-ink/60 transition-colors duration-200 hover:bg-muted/20 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

const ErrorText = ({ children }) =>
  children ? (
    <p
      role="alert"
      className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
    >
      {children}
    </p>
  ) : null;

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-ink/60">{hint}</span>}
  </label>
);

/* ------------------------------------------------------------------ */
/* Table                                                               */
/* ------------------------------------------------------------------ */
function EventsTable({ events, onView, onEdit, onDelete, onAddSeats }) {
  const th = "px-4 py-3 text-left text-xs font-medium text-ink/60";
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-muted/30 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-muted/30 bg-muted/10">
            <tr>
              <th className={`${th} w-14`}>#</th>
              <th className={th}>Image</th>
              <th className={th}>Event</th>
              <th className={`${th} hidden sm:table-cell`}>Date</th>
              <th className={`${th} hidden md:table-cell`}>Venue</th>
              <th className={th}>Seats</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted/20">
            {events.map((event, i) => {
              const status = getStatus(event);
              const image = event.images?.[0]?.url;
              return (
                <tr
                  key={event._id}
                  tabIndex={0}
                  onClick={() => onView(event)}
                  onKeyDown={(e) => e.key === "Enter" && onView(event)}
                  className="cursor-pointer transition-colors duration-200 hover:bg-muted/10 focus-visible:bg-muted/10 focus-visible:outline-none"
                >
                  <td className="px-4 py-3 text-ink/60">{i + 1}</td>
                  <td className="px-4 py-3">
                    {image ? (
                      <img
                        src={image}
                        alt={event.title}
                        loading="lazy"
                        className="h-12 w-16 rounded-lg object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-muted/20 text-ink/40">
                        <ImageOff size={18} />
                      </span>
                    )}
                  </td>
                  <td className="max-w-[220px] px-4 py-3">
                    <p className="truncate font-medium text-ink">
                      {event.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="truncate text-xs text-ink/60">
                        {event.category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                      >
                        {status}
                      </span>
                    </div>
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-ink/80 sm:table-cell">
                    {formatDate(event.eventDate)}
                  </td>
                  <td className="hidden max-w-[180px] truncate px-4 py-3 text-ink/80 md:table-cell">
                    {event.venue}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="mb-1.5 text-xs text-ink/60">
                      <span className="font-medium text-ink">
                        {event.availableTickets}
                      </span>{" "}
                      / {event.totalTickets} left
                    </p>
                    <button
                      type="button"
                      onClick={stop(() => onAddSeats(event))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-moss/40 px-2.5 py-1 text-xs font-medium text-moss transition-colors duration-200 hover:bg-moss hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
                    >
                      <Armchair size={14} /> Add seats
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${event.title}`}
                        onClick={stop(() => onEdit(event))}
                        className="rounded-lg p-2 text-ink/60 transition-colors duration-200 hover:bg-muted/20 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${event.title}`}
                        onClick={stop(() => onDelete(event))}
                        className="rounded-lg p-2 text-ink/60 transition-colors duration-200 hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Details modal                                                       */
/* ------------------------------------------------------------------ */
function DetailsModal({ event, onClose, onEdit, onDelete }) {
  const [active, setActive] = useState(0);
  const images = event.images ?? [];
  const status = getStatus(event);

  const Detail = ({ label, children }) => (
    <div>
      <dt className="text-xs text-ink/60">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-ink">{children}</dd>
    </div>
  );

  return (
    <Modal title="Event details" onClose={onClose}>
      <div className="space-y-6 p-5 sm:p-6">
        <div>
          {images.length ? (
            <img
              src={images[active]?.url}
              alt={event.title}
              className="h-56 w-full rounded-xl object-cover sm:h-72"
            />
          ) : (
            <div className="flex h-56 w-full items-center justify-center rounded-xl bg-muted/20 text-ink/40 sm:h-72">
              <ImageOff size={32} />
            </div>
          )}
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.publicId ?? img.url}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors duration-200 ${
                    i === active
                      ? "border-moss"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-xl font-semibold text-ink">{event.title}</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
          >
            {status}
          </span>
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-ink/80">
          {event.description}
        </p>

        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-muted/10 p-4 sm:grid-cols-3">
          <Detail label="Category">{event.category}</Detail>
          <Detail label="Event code">{event.eventCode}</Detail>
          <Detail label="Ticket price">{formatPrice(event.ticketPrice)}</Detail>
          <Detail label="Date">{formatDate(event.eventDate)}</Detail>
          <Detail label="Time">{formatTime(event.eventDate)}</Detail>
          <Detail label="Venue">{event.venue}</Detail>
          <Detail label="Total seats">{event.totalTickets}</Detail>
          <Detail label="Available">{event.availableTickets}</Detail>
          <Detail label="Sold">
            {event.totalTickets - event.availableTickets}
          </Detail>
        </dl>

        <div className="flex items-center justify-between border-t border-muted/30 pt-5">
          <button
            type="button"
            className={dangerBtn}
            onClick={() => onDelete(event)}
          >
            <Trash2 size={16} /> Delete
          </button>
          <button
            type="button"
            className={primaryBtn}
            onClick={() => onEdit(event)}
          >
            <Pencil size={16} /> Update
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Edit modal                                                          */
/* ------------------------------------------------------------------ */
function EditModal({ event, categories, onClose, onSaved }) {
  const sold = event.totalTickets - event.availableTickets;
  const [form, setForm] = useState({
    title: event.title ?? "",
    description: event.description ?? "",
    category: event.category ?? "",
    venue: event.venue ?? "",
    eventDate: toDateTimeLocal(event.eventDate),
    ticketPrice: event.ticketPrice ?? 0,
    totalTickets: event.totalTickets ?? 1,
  });
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (name) => (e) =>
    setForm((f) => ({ ...f, [name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("description", form.description.trim());
      fd.append("category", form.category.trim());
      fd.append("venue", form.venue.trim());
      fd.append("eventDate", new Date(form.eventDate).toISOString());
      fd.append("ticketPrice", form.ticketPrice);
      fd.append("totalTickets", form.totalTickets);
      // ASSUMPTION: multer field name is "images"
      files.forEach((f) => fd.append("images", f));
      onSaved(await updateEvent(event._id, fd));
    } catch (err) {
      setError(errorMessage(err, "Could not update the event."));
      setSaving(false);
    }
  };

  return (
    <Modal title="Update event" onClose={saving ? () => {} : onClose}>
      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Event name">
              <input
                required
                className={inputClass}
                value={form.title}
                onChange={set("title")}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea
                required
                rows={4}
                className={inputClass}
                value={form.description}
                onChange={set("description")}
              />
            </Field>
          </div>
          <Field label="Category">
            <input
              required
              list="event-categories"
              className={inputClass}
              value={form.category}
              onChange={set("category")}
            />
            <datalist id="event-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Venue">
            <input
              required
              className={inputClass}
              value={form.venue}
              onChange={set("venue")}
            />
          </Field>
          <Field label="Date and time">
            <input
              required
              type="datetime-local"
              className={inputClass}
              value={form.eventDate}
              onChange={set("eventDate")}
            />
          </Field>
          <Field label="Ticket price">
            <input
              required
              type="number"
              min="0"
              step="any"
              className={inputClass}
              value={form.ticketPrice}
              onChange={set("ticketPrice")}
            />
          </Field>
          <Field
            label="Total seats"
            hint={`${sold} already sold, so this can't go below ${Math.max(sold, 1)}. Available seats adjust automatically.`}
          >
            <input
              required
              type="number"
              min={Math.max(sold, 1)}
              step="1"
              className={inputClass}
              value={form.totalTickets}
              onChange={set("totalTickets")}
            />
          </Field>
          <Field label="Event code" hint="The event code can't be changed.">
            <input
              disabled
              className={`${inputClass} cursor-not-allowed bg-muted/10`}
              value={event.eventCode}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="Add images"
              hint="New images are added to the existing ones. Existing images are kept."
            >
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files))}
                className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white`}
              />
            </Field>
          </div>
        </div>

        <ErrorText>{error}</ErrorText>

        <div className="flex justify-end gap-3 border-t border-muted/30 pt-5">
          <button
            type="button"
            className={secondaryBtn}
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" className={primaryBtn} disabled={saving}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Add seats modal                                                     */
/* ------------------------------------------------------------------ */
function SeatsModal({ event, onClose, onSaved }) {
  const [seats, setSeats] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const count = Number(seats);
  const valid = Number.isInteger(count) && count >= 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valid) return setError("Enter a whole number of seats, 1 or more.");
    setSaving(true);
    setError("");
    try {
      onSaved(await addSeats(event._id, count));
    } catch (err) {
      setError(errorMessage(err, "Could not add seats."));
      setSaving(false);
    }
  };

  return (
    <Modal title="Add seats" size="md" onClose={saving ? () => {} : onClose}>
      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
        <div>
          <p className="font-medium text-ink">{event.title}</p>
          <p className="mt-1 text-sm text-ink/60">
            {event.availableTickets} available of {event.totalTickets} total
          </p>
        </div>
        <Field label="Seats to add">
          <input
            autoFocus
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            className={inputClass}
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            placeholder="e.g. 50"
          />
        </Field>
        {valid && (
          <p className="rounded-xl bg-muted/10 px-3.5 py-2.5 text-sm text-ink/80">
            New totals:{" "}
            <span className="font-medium text-ink">
              {event.totalTickets + count}
            </span>{" "}
            seats,{" "}
            <span className="font-medium text-ink">
              {event.availableTickets + count}
            </span>{" "}
            available.
          </p>
        )}
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className={secondaryBtn}
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={primaryBtn}
            disabled={saving || !valid}
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Add seats
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Delete confirmation                                                 */
/* ------------------------------------------------------------------ */
function DeleteDialog({ event, loading, error, onConfirm, onCancel }) {
  return (
    <Modal
      title="Delete event"
      size="md"
      onClose={loading ? () => {} : onCancel}
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle size={20} />
          </span>
          <p className="text-sm leading-relaxed text-ink/80">
            Delete &ldquo;{event.title}&rdquo;? This permanently removes the
            event and can&rsquo;t be undone.
          </p>
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            className={secondaryBtn}
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={dangerBtn}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
const DEFAULT_FILTERS = { search: "", category: "all", status: "all" };

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [modal, setModal] = useState(null); // { type, id? }
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadEvents = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      setEvents(await fetchEvents());
    } catch (err) {
      setError(errorMessage(err, "Could not load events."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const selected = events.find((e) => e._id === modal?.id);
  const open = (type, event) => setModal({ type, id: event?._id });
  const close = useCallback(() => {
    setModal(null);
    setDeleteError("");
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    events.forEach((e) => {
      const key = e.category?.trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, e.category.trim());
    });
    return [...map.values()].sort((a, b) => a.localeCompare(b));
  }, [events]);

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return events.filter(
      (e) =>
        (!q || e.title?.toLowerCase().includes(q)) &&
        (filters.category === "all" ||
          e.category?.trim().toLowerCase() ===
            filters.category.toLowerCase()) &&
        (filters.status === "all" || getStatus(e) === filters.status),
    );
  }, [events, filters]);

  const filtersActive =
    filters.search || filters.category !== "all" || filters.status !== "all";

  const replaceEvent = (updated, message) => {
    setEvents((list) => list.map((e) => (e._id === updated._id ? updated : e)));
    setNotice(message);
    close();
  };

  const handleAdded = () => {
    close();
    setNotice("Event created successfully.");
    loadEvents(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      await removeEvent(selected._id);
      close();
      setNotice("Event deleted successfully.");
      await loadEvents(true);
    } catch (err) {
      setDeleteError(errorMessage(err, "Could not delete the event."));
    } finally {
      setDeleting(false);
    }
  };

  const emptyBox =
    "flex flex-col items-center gap-3 rounded-2xl border border-dashed border-muted/60 bg-white px-6 py-14 text-center";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Manage Events
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            {loading
              ? "Loading events..."
              : `${events.length} ${events.length === 1 ? "event" : "events"} in total`}
          </p>
        </div>
        <button
          type="button"
          className={primaryBtn}
          onClick={() => open("add")}
        >
          <Plus size={18} /> Add Event
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
          />
          <input
            type="search"
            aria-label="Search events by name"
            placeholder="Search events by name"
            className={`${inputClass} pl-10`}
            value={filters.search}
            onChange={(e) =>
              setFilters((f) => ({ ...f, search: e.target.value }))
            }
          />
        </div>
        <select
          aria-label="Filter by category"
          className={`${inputClass} md:w-48`}
          value={filters.category}
          onChange={(e) =>
            setFilters((f) => ({ ...f, category: e.target.value }))
          }
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          className={`${inputClass} md:w-44`}
          value={filters.status}
          onChange={(e) =>
            setFilters((f) => ({ ...f, status: e.target.value }))
          }
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl bg-success/15 px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircle2 size={18} /> {notice}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div
          className="space-y-3 rounded-2xl border border-muted/30 bg-white p-4 shadow-sm"
          aria-busy="true"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex animate-pulse items-center gap-4">
              <div className="h-12 w-16 rounded-lg bg-muted/20" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 rounded bg-muted/20" />
                <div className="h-3 w-1/5 rounded bg-muted/20" />
              </div>
              <div className="hidden h-3 w-24 rounded bg-muted/20 sm:block" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-danger/30 bg-danger/5 px-6 py-12 text-center">
          <AlertCircle size={32} className="text-danger" />
          <p className="text-sm text-ink">{error}</p>
          <button
            type="button"
            className={secondaryBtn}
            onClick={() => loadEvents()}
          >
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className={emptyBox}>
          <CalendarX size={32} className="text-ink/40" />
          <div>
            <p className="font-medium text-ink">No events yet</p>
            <p className="mt-1 text-sm text-ink/60">
              Create your first event to start selling tickets.
            </p>
          </div>
          <button
            type="button"
            className={primaryBtn}
            onClick={() => open("add")}
          >
            <Plus size={18} /> Add Event
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className={emptyBox}>
          <FilterX size={32} className="text-ink/40" />
          <div>
            <p className="font-medium text-ink">No events match your filters</p>
            <p className="mt-1 text-sm text-ink/60">
              Try a different name, category, or status.
            </p>
          </div>
          {filtersActive && (
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => setFilters(DEFAULT_FILTERS)}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <EventsTable
          events={filtered}
          onView={(e) => open("details", e)}
          onEdit={(e) => open("edit", e)}
          onDelete={(e) => open("delete", e)}
          onAddSeats={(e) => open("seats", e)}
        />
      )}

      {/* Modals */}
      {modal?.type === "add" && (
        <Modal title="Add event" size="xl" onClose={close}>
          {/* ASSUMPTION: AddEvent accepts onSuccess / onClose props */}
          <AddEvent onSuccess={handleAdded} onClose={close} />
        </Modal>
      )}
      {modal?.type === "details" && selected && (
        <DetailsModal
          event={selected}
          onClose={close}
          onEdit={(e) => open("edit", e)}
          onDelete={(e) => open("delete", e)}
        />
      )}
      {modal?.type === "edit" && selected && (
        <EditModal
          event={selected}
          categories={categories}
          onClose={close}
          onSaved={(updated) =>
            replaceEvent(updated, "Event updated successfully.")
          }
        />
      )}
      {modal?.type === "seats" && selected && (
        <SeatsModal
          event={selected}
          onClose={close}
          onSaved={(updated) =>
            replaceEvent(updated, "Seats added successfully.")
          }
        />
      )}
      {modal?.type === "delete" && selected && (
        <DeleteDialog
          event={selected}
          loading={deleting}
          error={deleteError}
          onConfirm={handleDelete}
          onCancel={close}
        />
      )}
    </div>
  );
}
