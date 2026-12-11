# AI Usage Documentation – Event Management & Booking Module

## Project

**Event Ticket Booking Backend**

**AI Tool Used:** ChatGPT

## 1. Event Management APIs

ChatGPT was used as a development assistant for designing, implementing, reviewing, and testing the Event Management APIs.

### APIs Covered

- `POST /api/events` – Create an event.
- `GET /api/events` – Retrieve upcoming events.
- `GET /api/events/search` – Search and filter events.
- `PUT /api/events/:id` – Update an event.
- `DELETE /api/events/:id` – Delete an event.

### AI Assistance

- Helped prepare Jest and Supertest test cases for event creation and retrieval.
- Assisted with event controller implementation and request validation.
- Reviewed required event fields and Mongoose schema validation.
- Discussed event date, ticket price, and ticket quantity validation.
- Explained MongoDB duplicate key error `11000` and handling duplicate event codes.
- Helped design search functionality using event name, venue, category, date range, and price range.
- Analyzed failing tests related to missing route registration, incorrect route mounting, and Mongoose validation.

## 2. Event Model and Validation

ChatGPT was used to review the existing Mongoose Event Model and discuss improvements.

### Areas Covered

- Required event fields and schema validation.
- Unique event code handling.
- Uppercase event code storage.
- Event date validation.
- Ticket price and ticket quantity validation.
- Maintaining consistency between `totalTickets` and `availableTickets`.
- Defaulting available tickets to the total ticket count when appropriate.

The existing model structure was reviewed, and targeted improvements were discussed rather than unnecessarily rewriting the model.

## 3. Event Search and Filtering

**Endpoint:** `GET /api/events/search`

ChatGPT was used to design test cases and discuss the search and filtering requirements.

### Search Scenarios

- Search events by name.
- Search events by venue.
- Filter events by category.
- Filter by date range.
- Filter by minimum and maximum ticket price.
- Apply multiple search filters together.

AI assistance was also used to analyze failing search tests and investigate route registration and Express route ordering.

## 4. Event Updates, Deletion, and Seat Management

ChatGPT assisted with discussing test scenarios and validation requirements for event updates, deletion, and seat management.

### Areas Covered

- Updating event details.
- Handling invalid event IDs.
- Handling nonexistent events.
- Validating updated event fields.
- Checking admin authorization.
- Preventing invalid seat quantities.

### Add Seats API

**Endpoint:** `POST /api/events/:id/add-seats`

AI assistance included:

- Designing Jest and Supertest test cases.
- Validating event IDs and seat quantities.
- Checking admin authorization.
- Updating `totalTickets` and `availableTickets`.
- Reviewing the use of MongoDB's atomic `$inc` operator to reduce race conditions during concurrent updates.

## 5. Ticket Booking API

**Endpoint:** `POST /api/events/:id/book`

ChatGPT was used to assist with the booking controller logic and test case design.

### AI Assistance

- Validating event IDs and ticket quantities.
- Checking whether the event exists.
- Preventing bookings for events that have already started.
- Checking available ticket quantities.
- Preventing bookings that exceed available seats.
- Decreasing available seats after successful booking.
- Calculating the total booking price.
- Discussing seat restoration if booking creation fails.

### Testing Scenarios

- Successful ticket booking.
- Missing authentication.
- Missing or invalid ticket quantities.
- Zero and negative ticket quantities.
- Decimal ticket quantities.
- Insufficient available seats.
- Booking past events.
- Invalid event IDs.
- Nonexistent events.
- Verifying available seat counts after booking.

## 6. Get My Bookings API

**Endpoint:** `GET /api/bookings/me`

ChatGPT assisted with implementing and testing the authenticated user's booking retrieval functionality.

### AI Assistance

- Fetching bookings using the authenticated user's ID.
- Populating associated event details.
- Sorting bookings by creation date.
- Returning an empty array when the user has no bookings.
- Reviewing the response structure and controller logic.

### Testing Scenarios

- Retrieve only the logged-in user's bookings.
- Reject requests without an authentication token.
- Return an empty array when the user has no bookings.

AI assistance was also used to inspect a failing test assertion and compare the test output with the actual test source code.

## 7. Cancel Booking API

**Endpoint:** `POST /api/bookings/:id/cancel`

ChatGPT was used to design cancellation test cases and review the cancellation controller implementation.

### AI Assistance

- Validating booking IDs.
- Checking whether the booking exists.
- Verifying booking ownership.
- Preventing cancellation after the event starts.
- Preventing duplicate cancellation.
- Updating booking status to `cancelled`.
- Restoring available seats after successful cancellation.
- Reviewing database update operations to prevent duplicate seat restoration.

### Testing Scenarios

- Successful booking cancellation.
- Missing authentication token.
- Another user attempting to cancel the booking.
- Invalid booking ID.
- Nonexistent booking.
- Duplicate cancellation.
- Cancellation after the event has started.
- Verification that available seats are restored correctly.

## 8. Debugging and Code Review

ChatGPT was used throughout these tasks to:

- Analyze Jest and Supertest test failures.
- Understand Mongoose validation errors.
- Investigate missing API routes and incorrect route registration.
- Explain MongoDB operations such as `$inc` and duplicate key errors.
- Review controller logic and API response structures.
- Suggest improvements to validation and error handling.
- Identify potential issues without unnecessarily rewriting existing working code.

## 9. Development Approach and Human Contribution

The development followed a Test-Driven Development approach:

**RED → GREEN → REFACTOR**

AI assistance was used for:

- Test case preparation.
- Controller implementation suggestions.
- Code review.
- Debugging and explanations.
- Improving validation and database operations.

The developer remained responsible for:

- Integrating changes into the existing MVC architecture.
- Reviewing AI-generated suggestions.
- Running Jest and Supertest locally.
- Sharing actual test failures for debugging.
- Making final implementation decisions.
- Verifying the resulting functionality.

**Note:** ChatGPT served as a development assistant. All suggestions were reviewed against the existing project code and test results. The developer retained responsibility for implementation and verification.

**Here i have debugged jwt configuration for jest:**
https://chatgpt.com/share/6b1c640e-e6e8-83e8-95a0-164a6d10d701
