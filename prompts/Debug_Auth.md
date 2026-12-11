# AI Usage Report – Backend Authentication API Testing

## AI Tool

- **Tool:** ChatGPT
- **Model:** GPT-6
- **Session:** Debugging and completing Register/Login API tests
- **Date:** 11 December 2026

## Objective

Use AI assistance to debug backend authentication APIs, understand Jest test setup, resolve login test failures, and complete automated tests for user registration and login.

## Work Discussed

### 1. Debugging Login API

I shared Jest output showing login test failures.

Initial errors:

- `secretOrPrivateKey must have a value`
- `Illegal arguments: undefined, string`
- Login tests receiving HTTP 500 instead of expected status codes.

ChatGPT helped identify:

- Missing required-field validation before password comparison.
- Missing JWT_SECRET environment configuration.

### 2. Reviewing Login Controller

I shared my `authController.js` implementation.

ChatGPT reviewed the login flow and suggested:

1. Extract email and password.
2. Validate required fields.
3. Find the user by email.
4. Handle unregistered users.
5. Compare the submitted password with the stored hash.
6. Generate a JWT after successful authentication.
7. Return the token and user details without exposing the password.

### 3. Debugging JWT Generation

After fixing password validation, JWT generation still failed because `process.env.JWT_SECRET` was undefined.

ChatGPT helped identify the missing environment configuration and explained how to:

- Configure a test JWT secret.
- Use `jwt.sign()` correctly.
- Throw a clear error if the secret is missing.

### 4. Understanding Jest Setup Files

I shared my Jest configuration and existing `setup.test.js` file.

ChatGPT explained the difference:

- `jest.config.js`: Configures Jest.
- `setup.js`: Configures the testing environment.
- `setup.test.js`: Contains actual test cases.

The recommended test configuration uses:

```js
setupFiles: ["<rootDir>/tests/setup.js"];
```

The test setup file contains:

```js
process.env.JWT_SECRET = "test_secret_key";
```

### 5. Secret Management

I asked whether the test JWT secret would be pushed to GitHub.

ChatGPT explained the difference between test and production secrets and recommended:

- Using a dummy secret for automated tests.
- Keeping real secrets in `.env`.
- Adding `.env` to `.gitignore`.
- Maintaining `.env.example` without actual credentials.

## Final Test Results

Command executed:

```bash
npm test -- --runInBand tests/auth.test.js
```

Result:

```text
Test Suites: 1 passed, 1 total
Tests:       12 passed, 12 total
Snapshots:   0 total
```

### Test Coverage

| API      | Test scenario                      | Result |
| -------- | ---------------------------------- | ------ |
| Register | Register a new user successfully   | Passed |
| Register | Missing required fields            | Passed |
| Register | Invalid email                      | Passed |
| Register | Password shorter than 8 characters | Passed |
| Register | Duplicate email                    | Passed |
| Register | Password not returned in response  | Passed |
| Register | Password not stored as plain text  | Passed |
| Login    | Login with valid credentials       | Passed |
| Login    | Missing email or password          | Passed |
| Login    | Unregistered email                 | Passed |
| Login    | Incorrect password                 | Passed |
| Login    | Password not returned in response  | Passed |

## How AI Was Used

ChatGPT was used as a development assistant to:

- Interpret Jest errors and test output.
- Debug HTTP 500 errors.
- Review authentication controller logic.
- Explain bcrypt password comparison.
- Explain JWT generation and secret configuration.
- Understand Jest setup files and configuration.
- Understand secure environment-variable management.
- Suggest debugging steps and test commands.

## Developer Contribution

I shared the relevant controller code, Jest configuration, and test outputs; reviewed the explanations; implemented the changes; executed the tests; and verified the final results.

The application implementation, project integration, test execution, and verification were part of my development work. AI suggestions were reviewed and applied where appropriate.

## Outcome

The Register and Login authentication APIs were successfully tested, with **12 out of 12 authentication tests passing**.

This session helped me understand backend debugging, Jest configuration, JWT authentication, secure secret management, and test-driven development.

**Here i have debugged jwt configuration for jest:**
https://chatgpt.com/share/6b1c0b99-cca0-83e8-9b31-e80949fa0cb2
