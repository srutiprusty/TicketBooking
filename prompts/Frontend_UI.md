# AI Usage Log: Frontend (Admin + Public UI Restyle)

- **Student:** Sruti
- **Project:** Event ticketing app (React + Vite + Tailwind v4, Vitest + Testing Library)
- **AI tool:** Claude (Anthropic), via the claude.ai chat interface
- **Date:** 13 December 2026
- **Scope:** Frontend: admin section, Home page, Events page

---

## 1. Summary

I used Claude to restyle the admin section (Dashboard, Manage Events, Sidebar, Layout) and the public Home and Events pages to match a "kraft paper / ticket stub" theme and the reference mockups I supplied. The existing Vitest test files were **not modified**; the AI was asked to write markup that keeps those tests passing.

The business logic (API calls, validation, edit/delete, pagination) was already written by me. The AI's work was mainly **visual restyling, finishing half-generated files, and a few bug fixes**.

---

## 2. What I provided to the AI

| Input                                                                                         | Purpose                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `AdminDashBoard.jsx`, `AdminEvents.jsx`, `ManageEvents.jsx`, `SideBar.jsx`, `AdminLayout.jsx` | Existing code to restyle                         |
| `AdminDashBoard.test.jsx`, `AdminEvents.test.jsx`                                             | Tests that had to keep passing, unchanged        |
| 2 mockup images (admin dashboard, manage events)                                              | Target visual design for admin                   |
| Home mockup image + `Home.jsx`, `EventCover.jsx`                                              | Target design for the public home page           |
| `Events.jsx`                                                                                  | So the Home search and category links could work |
| Screenshot of the search/filter bar                                                           | A UI alignment bug to fix                        |

---

## 3. Prompts / requests (in order)

1. Restyle the admin section to match the sample images, responsive, without breaking tests, and give complete files (an earlier AI generation had been cut off halfway).
2. Ended events show on the dashboard but not in the Manage Events table. Fix it so they appear in the **Ended** tab.
3. Fix the misaligned search icon in the search/filter bar (screenshot).
4. Make `Home.jsx` match the home-page mockup more exactly.
5. Asked whether the non-working search/category UI should be kept.
6. Shared `Events.jsx` and asked for the changes needed to make those controls work.
7. Asked whether the changes would pass the existing tests.
8. Asked for this usage log.

---

## 4. What the AI produced

| File                         | What changed                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SideBar.jsx`                | Completed the truncated file; paper-notebook sidebar, active-item stamp bar, collapse and logout buttons                                          |
| `AdminLayout.jsx`            | Same logic; content wrapped in a parchment "sheet" panel                                                                                          |
| `AdminDashBoard.jsx`         | Completed the truncated file; ticket-style stat cards, Recent Events table, empty/error/loading states                                            |
| `AdminEvents.jsx`            | Full restyle: search + category strip, status tabs (All/Live/Sold out/Ended), capacity/revenue/status columns, numbered pagination, styled modals |
| `Home.jsx`                   | Hero ticket with stamps, category ticket tiles, polaroid-style event cards, perks band                                                            |
| `Events.jsx` (snippets only) | Read `search`, `category`, `venue` from the URL so Home links work                                                                                |

### Bug fixes made along the way

- **Edit-date shift:** the edit form converted the event date to UTC, so the time shifted every time an event was saved. Now it uses local time.
- **Error handling:** a failed delete used to replace the whole table with "Unable to load events." Fetch, form, and delete errors are now separate.
- **Ended events missing:** `/events` appears to return only upcoming events, so the admin table now also loads `/events/search` and merges by `_id`.
- **Search icon alignment:** fixed with `items-end` and a fixed input height.

---

## 5. How test compatibility was handled

The AI read both test files and preserved what they depend on:

- Exact label texts (`Event Code`, `Event Title`, `Date & Time`, `Filter by Category`, etc.) and the `Search events...` placeholder
- Single occurrence of titles/venues in the DOM (no duplicated mobile card layout), so `getByText` stays unique
- Table column headers (`Serial Number`, `Image`, `Name`, `Date`, `Venue`) and a single header row
- The Delete modal heading's parent containing its confirm button
- `api.get("/events")` still called with exactly that argument
- Dashboard stat values not duplicated elsewhere (tests count elements with text `"0"` and `"3"`)

**Important:** the AI could not execute the test suite in this chat. Test compatibility was checked by reading the tests, not by running them. I need to run `npx vitest run` myself to confirm.

---

## 6. Limits and things I verified or still need to verify

- [ ] Run the full test suite and fix anything that fails (the Home tests were not shared with the AI, so they are the most likely to need attention).
- [ ] Confirm what `GET /events/search` returns on my backend. If it also hides past events, the fix belongs in the backend, not the frontend.
- [ ] Check the layout visually in the browser (desktop and mobile). Only class names were written, with no screenshots of the result.
- [ ] The theme classes (`tk-ticket`, `tk-paper`, `tk-stamp`, `tk-tape`, `tk-spiral`, `tk-barcode`) and colour tokens already exist in my CSS; the AI only reused them and did not see their definitions.
- [ ] Decide whether to keep or remove the Home search row and category tiles; they only work with the `Events.jsx` URL-param changes applied.
- [ ] Charts, activity log, venue/date-range filters and "draft/pending" statuses from the mockups were **not** built, since my API does not provide that data.

---

## 7. My own contribution

- Wrote the original components, API integration, validation, pagination, and test suites.
- Supplied the design mockups and the theme (colour tokens and `tk-*` classes).
- Reviewed the AI output, reported issues (missing ended events, misaligned search icon, non-working UI), and decided what to keep.
- I remain responsible for understanding, testing, and maintaining all submitted code.

---

## 8. Reflection

The AI was most useful for finishing truncated files and applying a consistent visual style quickly. Its limits were that it could not run my tests or see the rendered result, and it made assumptions about my backend that I had to check. Constraints given up front (don't touch the tests) shaped much of its output, so stating those early made a real difference.

### Link:-

https://claude.ai/share/cd093368-2619-4a8d-973a-358d0a43e814
