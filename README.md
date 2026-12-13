# Eventify – Event Ticket Booking Platform

Eventify is a full-stack event ticket booking platform developed using a Test-Driven Development (TDD) approach. It allows users to explore upcoming events, view event details, create accounts, and book tickets. Administrators can create and manage events, track ticket availability, and monitor bookings through an admin dashboard.

## Live Application

- **Frontend:** https://eventifybooking.vercel.app/
- **Backend API:** https://eventifybackendsruti.vercel.app/
- **API Health Check:** https://eventifybackendsruti.vercel.app/api/health

## Features

### User

- User registration and login
- Browse upcoming events
- View event details
- Search and filter events
- Book event tickets
- View personal booking history
- Cancel bookings

### Admin

- Admin authentication and role-based access
- Create new events with image uploads
- Update and delete events
- Manage ticket availability
- View dashboard statistics
- Monitor event bookings

## Technology Stack

| Category          | Technologies                           |
| ----------------- | -------------------------------------- |
| Frontend          | React, Vite, Tailwind CSS              |
| State Management  | Redux Toolkit                          |
| API Communication | Axios                                  |
| Backend           | Node.js, Express.js                    |
| Database          | MongoDB, Mongoose                      |
| Authentication    | JWT, bcryptjs                          |
| Image Uploads     | Cloudinary                             |
| Backend Testing   | Jest, Supertest, MongoDB Memory Server |
| Frontend Testing  | Vitest, React Testing Library          |
| Deployment        | Vercel                                 |

## Project Structure

```text
TicketBooking/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
├   ├   ├── services/
│   │   └── tests/
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── package.json
│   └── .env
│
├── reports/
│   ├── backend.txt
│   └── frontend.txt
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/srutiprusty/TicketBooking.git
cd TicketBooking
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
ADMIN_NAME=Event Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourStrongPassword123
FRONTEND_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

Start the backend development server:

```bash
npm run dev
```

The backend API runs at:

`http://localhost:4000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:4000/api
```

Start the frontend development server:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## API Endpoints

The backend provides the following API route groups:

| Route           | Description                                               |
| --------------- | --------------------------------------------------------- |
| `/api/health`   | Check backend API status                                  |
| `/api/auth`     | User registration and authentication                      |
| `/api/events`   | Event creation, listing, searching, updating and deletion |
| `/api/bookings` | Booking retrieval and cancellation                        |

### Health Check

**Request:**

```http
GET /api/health
```

**Successful Response:**

```json
{
  "success": true,
  "message": "Event Ticket Booking API is running"
}
```

**Expected Status:** `200 OK`

## Testing

The project includes automated frontend and backend tests.

### Backend Tests

**Framework:** Jest and Supertest

Run backend tests:

```bash
cd backend
npm test
```

Generate backend coverage:

```bash
npm run test:coverage
```

**Latest Backend Test Results:**

| Metric             | Result |
| ------------------ | -----: |
| Test Suites Passed |      3 |
| Tests Passed       |     86 |
| Tests Failed       |      0 |
| Statement Coverage | 74.79% |
| Branch Coverage    | 72.60% |
| Function Coverage  | 73.07% |
| Line Coverage      | 75.00% |

Coverage report: `backend/coverage/lcov-report/index.html`

### Frontend Tests

**Framework:** Vitest and React Testing Library

Run frontend tests:

```bash
cd frontend
npm run test:run
```

Generate frontend coverage:

```bash
npm run test:coverage
```

**Latest Frontend Test Results:**

| Metric             | Result |
| ------------------ | -----: |
| Test Files Passed  |      6 |
| Tests Passed       |    107 |
| Tests Failed       |      0 |
| Statement Coverage | 90.18% |
| Branch Coverage    | 78.10% |
| Function Coverage  | 87.87% |
| Line Coverage      | 91.48% |

Coverage report: `frontend/coverage/index.html`

Detailed test reports are available in:

- `reports/backend.txt`
- `reports/frontend.txt`

## Deployment

The frontend and backend are deployed separately using Vercel.

### Backend Deployment

1. Deploy the backend project to Vercel.
2. Configure `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL` in the Vercel environment variables.
3. Verify the API using the health-check endpoint.

### Frontend Deployment

1. Deploy the frontend project to Vercel.
2. Configure `VITE_API_URL` with the production backend API URL:

```env
VITE_API_URL=https://eventifybackendsruti.vercel.app/api
```

3. Redeploy the frontend after updating environment variables.
4. Verify authentication, event browsing, and ticket booking on the live application.

## Security Notes

- Passwords are hashed before being stored in the database.
- JWT-based authentication protects restricted routes.
- Role-based authorization restricts admin operations.
- CORS is configured to allow the frontend application.
- Environment variables are used to store sensitive configuration.
- Never commit `.env` files, database credentials, or JWT secrets.

### Screenshots

## Screenshots

### 1. Home Page – Explore Events

![Home Page – Explore Events](screenshots/image.png)

### 2. My Bookings Page

![My Bookings Page](screenshots/image-1.png)

### 3. Explore Events Page

![Explore Events Page](screenshots/image-2.png)

### 4. Event Details and Ticket Booking

![Event Details and Ticket Booking](screenshots/image-3.png)

### 5. Admin Event Management Page

![Admin Event Management Page](screenshots/image-4.png)

### 6. Admin Dashboard

![Admin Dashboard](screenshots/image-5.png)
