# AI Usage Documentation – Event Ticket Booking

## Session 1: Event Ticket Booking Planning

https://chatgpt.com/share/6b1bc5e6-08d8-83ec-87be-ae6230df31b7

Backend

**AI Tool:** ChatGPT

**Topics covered:**

- Understanding Test-Driven Development (TDD).
- RED, GREEN and REFACTOR workflow.
- Node.js, Express and MongoDB server setup.
- Jest and Supertest configuration.
- Health Check API implementation and testing.
- Debugging Express application and server separation.
- Git commits following TDD.
- AI co-author commit requirements.
- GitHub repository setup.

**Project:** Event Ticket Booking System  
**Technology Stack:** Node.js, Express.js, MongoDB, Jest, Supertest  
**Module System:** JavaScript ES Modules (ESM)

## Session Objective

To understand Test-Driven Development (TDD) and initialize the backend infrastructure for the Event Ticket Booking System using Node.js, Express.js and MongoDB.

## 1. Understanding Test-Driven Development

Discussed the fundamentals of TDD and its three stages:

- **RED:** Write a test before implementing the functionality and verify that it fails.
- **GREEN:** Implement the minimum code required to pass the test.
- **REFACTOR:** Improve the code while ensuring existing tests continue to pass.

Understood how this approach will be followed throughout backend development.

## 2. Backend Testing Tools

Discussed the purpose of the following tools:

- **Jest:** Testing framework used to write and execute automated tests.
- **Supertest:** Used to send HTTP requests to the Express application and verify API responses.
- **MongoDB Memory Server:** Provides an isolated temporary MongoDB instance for integration testing.

Also discussed the differences between unit testing, integration testing and API testing.

## 3. Backend Initialization

Discussed the initial backend setup, including:

- Initializing the Node.js project using `npm init -y`.
- Installing Express and Mongoose.
- Installing Jest, Supertest and MongoDB Memory Server.
- Configuring JavaScript ES Modules using `"type": "module"`.
- Creating environment variables.
- Configuring `.gitignore`.

## 4. NPM Scripts Configuration

Understood the purpose of the following scripts:

| Command                 | Purpose                                        |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Starts the development server using Nodemon.   |
| `npm start`             | Starts the server directly using Node.js.      |
| `npm test`              | Executes automated tests using Jest.           |
| `npm run test:watch`    | Automatically reruns tests when files change.  |
| `npm run test:coverage` | Executes tests and generates coverage reports. |

Also discussed `cross-env`, `NODE_OPTIONS=--experimental-vm-modules` and the Jest `--runInBand` option.

## 5. Server and Application Separation

Discussed the responsibilities of the two main files:

**app.js**

- Creates the Express application.
- Configures middleware.
- Registers API routes.
- Exports the Express application.

**server.js**

- Loads environment variables.
- Imports the Express application.
- Connects to MongoDB.
- Starts the HTTP server.
- Handles startup errors.

This separation allows Supertest to test the Express application without unnecessarily starting the actual HTTP server or connecting to the development database.

## 6. Initial Jest Setup

Created a basic test to verify that Jest was configured correctly.

Executed:

`npm test`

Result:

- Test Suites: 1 passed, 1 total.
- Tests: 1 passed, 1 total.
- Snapshots: 0 total.

This confirmed that Jest was installed and executing tests successfully.

## 7. First API – Health Check

Started implementing the first API using TDD.

**Requirement:**

Create a health-check endpoint:

`GET /api/v1/health`

Expected response:

```json
{
  "success": true,
  "message": "Event Ticket Booking API is running"
}
```

Created `tests/health.test.js` using Jest and Supertest.

The test verifies:

- HTTP status code 200.
- Success property is true.
- Expected response message is returned.

## 8. Debugging and Issues Encountered

### Issue 1: Cannot find module '../src/app.js'

**Cause:** The test attempted to import `app.js`, which had not yet been created.

**Resolution:** Created the Express application file with a basic Express instance and exported it.

### Issue 2: Expected 200 but received 404

**Cause:** The Express application was available, but the health-check endpoint had not yet been implemented.

**Analysis:** This was the expected RED stage of TDD.

### Issue 3: MongoDB connection and server startup during testing

Additional errors appeared:

- MongoDB connection attempts during Jest execution.
- Experimental VM module warning.
- Jest environment teardown errors.
- `process.exit(1)` being called after the test execution.

**Cause:** The test was indirectly importing `server.js`, which automatically started the server and initiated the MongoDB connection.

**Resolution discussed:**

Separate application configuration from server initialization.

- Tests should import only `app.js`.
- `server.js` should handle database connection and HTTP server startup.
- `app.js` should not import `server.js`.

## 9. Current Development Status

- [x] Node.js project initialized.
- [x] Dependencies installed.
- [x] ES Modules configured.
- [x] NPM scripts configured.
- [x] Jest configuration completed.
- [x] Initial Jest setup test passed.
- [x] Server initialization implemented.
- [x] Health-check test written.
- [x] Identified application/server separation issue.
- [x] Verify corrected application/server separation.
- [x] Complete health-check API (RED → GREEN → REFACTOR).
- [ ] Implement centralized error handling.
- [ ] Continue with the remaining backend modules.

## 10. Next Steps

The next development tasks are:

1. Verify that `app.js` and `server.js` are properly separated.
2. Rerun the health-check test and confirm that it fails only because the endpoint is missing.
3. Implement the health-check endpoint.
4. Verify that the test passes.
5. Refactor if necessary.
6. Continue implementing backend features using TDD.

**Development Approach:** All backend features will be developed incrementally using the RED → GREEN → REFACTOR methodology.

---

_This document records the AI-assisted learning, development guidance and debugging performed during this session. All implementation and testing results should be verified against the actual project repository and terminal output._

**Original Conversation:**
https://chatgpt.com/share/6b1bc4b0-f3a8-83e8-a539-774e1d47d9c2
