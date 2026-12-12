# AI Usage Documentation – Event Image Upload

## Feature: Event Poster Image Upload Using Cloudinary

### Objective

Implement image upload functionality for event creation and event updates using Cloudinary as the cloud storage service.

### Technology Used

- Node.js
- Express.js
- MongoDB and Mongoose
- Multer
- Cloudinary
- Jest
- Supertest
- MongoDB Memory Server

### AI Assistance

ChatGPT was used as a development assistant for the following tasks:

#### 1. Cloudinary Integration

- Assisted with integrating Cloudinary into the existing event management backend.
- Helped structure the image upload service.
- Reviewed the approach for uploading images using Multer and Cloudinary.
- Helped store uploaded image URLs and public IDs in the event document.

#### 2. Event Creation Image Upload

- Assisted in modifying the `createEvent` controller to support image uploads.
- Helped handle uploaded files through `req.files`.
- Assisted with storing multiple uploaded images in the event's `images` array.
- Helped handle Cloudinary upload errors.

#### 3. Event Update Image Upload

- Discussed extending image upload functionality to the event update API.
- Identified the need to support multipart form data in the update route.
- Planned integration of the existing Cloudinary upload service into `updateEvent`.
- Considered handling existing images when new images are uploaded.

#### 4. Automated Testing

- Assisted in updating the event integration test suite.
- Helped mock the Cloudinary upload service using Jest.
- Added test scenarios for successful image uploads.
- Added assertions to verify image URLs and public IDs in API responses and database records.
- Helped test upload-related error handling.

#### 5. Debugging and Validation

- Assisted in identifying issues related to multipart form data.
- Helped address numeric fields received as strings during multipart requests.
- Reviewed validation and error-handling scenarios.

### Testing Results

The event integration test suite was executed successfully.

- Test suites passed: 1
- Total tests passed: 60
- Failed tests: 0
- Execution time: 11.633 seconds

Command used:

```bash
npm test -- event.test.js
```

### Role of AI

ChatGPT was used for:

- Understanding implementation approaches.
- Suggesting code modifications.
- Designing integration test cases.
- Debugging errors.
- Reviewing implementation details.

All suggested changes were reviewed and integrated into the project as part of the development process.

### Human Contribution

The developer was responsible for:

- Understanding the existing backend architecture.
- Integrating and adapting the suggested changes.
- Running tests and verifying results.
- Reviewing implementation behavior and making development decisions.

### Original Conversation:

https://chatgpt.com/share/6b1d24ee-d1e0-83ec-b6ce-2a6afa2b7f64
