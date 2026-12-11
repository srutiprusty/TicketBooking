Event Ticket Booking System

A full-stack Event Ticket Booking System built as part of the Incubyte Software Engineering assessment. The project aims to provide a platform where users can explore events and book tickets through a simple and reliable interface.

Prerequisites

Make sure you have the following installed:

Node.js

npm

MongoDB (local installation or MongoDB Atlas)

Git

Getting Started

1. Clone the Repository

git clone https://github.com/srutiprusty/TicketBooking.git
cd TicketBooking

2. Backend Setup

Navigate to the backend directory:

cd backend

Install dependencies:

npm install

Create a .env file in the backend directory:

PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/event_ticket_booking
NODE_ENV=development
CLIENT_URL=http://localhost:5173

Update MONGO_URI if you are using MongoDB Atlas or another database connection.

Start the backend development server:

npm run dev

The backend server runs at:

http://localhost:5000

3. Frontend Setup

Open another terminal and navigate to the frontend directory:

cd frontend

Install dependencies:

npm install

Start the frontend development server:

npm run dev

The frontend development server runs at:

http://localhost:5173

Current API Endpoints

Health Check

GET /api/health

Checks whether the backend API is running.

Example successful response:

{
"success": true,
"message": "Event Ticket Booking API is running"
}

Expected HTTP status: 200 OK

Testing

The backend uses Jest and Supertest for automated API testing.

Run Tests

From the backend directory:

npm test
