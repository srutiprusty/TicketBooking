import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { store } from "../redux/store";
import Register from "../pages/auth/Register";
import Login from "../pages/auth/Login";

const renderRegister = () => {
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    </Provider>,
  );
};

const renderLogin = () =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </Provider>,
  );

describe("Register Component", () => {
  it("should display registration form fields", () => {
    renderRegister();

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /^register$/i }),
    ).toBeInTheDocument();
  });

  it("should show validation errors when fields are empty", async () => {
    const user = userEvent.setup();

    renderRegister();

    await user.click(screen.getByRole("button", { name: /^register$/i }));

    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it("should show an error for invalid email format", async () => {
    const user = userEvent.setup();

    renderRegister();

    await user.type(screen.getByLabelText(/name/i), "Sruti");
    await user.type(screen.getByLabelText(/email/i), "invalid-email");
    await user.type(screen.getByLabelText(/password/i), "password123");

    await user.click(screen.getByRole("button", { name: /^register$/i }));

    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
  });

  it("should show an error for password shorter than 8 characters", async () => {
    const user = userEvent.setup();

    renderRegister();

    await user.type(screen.getByLabelText(/name/i), "Sruti");
    await user.type(screen.getByLabelText(/email/i), "sruti@example.com");
    await user.type(screen.getByLabelText(/password/i), "123");

    await user.click(screen.getByRole("button", { name: /^register$/i }));

    expect(
      screen.getByText(/password must be at least 8 characters/i),
    ).toBeInTheDocument();
  });
});

describe("Login Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Form rendering
  it("should display login form fields", () => {
    renderLogin();
    expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  // 2. Empty form validation
  it("should show required errors when fields are empty", async () => {
    const user = userEvent.setup();

    renderLogin();
    await user.click(screen.getByRole("button", { name: /^login$/i }));

    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  // 3. Invalid email validation
  it("should show an error for invalid email format", async () => {
    const user = userEvent.setup();

    renderLogin();
    await user.type(screen.getByLabelText(/^email$/i), "invalid-email");
    await user.type(screen.getByLabelText(/^password$/i), "password123");

    await user.click(screen.getByRole("button", { name: /^login$/i }));

    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
  });

  // 4. Short password validation
  it("should show an error for password shorter than 6 characters", async () => {
    const user = userEvent.setup();

    renderLogin();
    await user.type(screen.getByLabelText(/^email$/i), "sruti@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "123");

    await user.click(screen.getByRole("button", { name: /^login$/i }));

    expect(
      screen.getByText(/password must be at least 6 characters/i),
    ).toBeInTheDocument();
  });

  // 5. Password visibility
  it("should toggle password visibility", async () => {
    const user = userEvent.setup();

    renderLogin();
    const passwordInput = screen.getByLabelText(/^password$/i);

    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: /show password/i }));

    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: /hide password/i }));

    expect(passwordInput).toHaveAttribute("type", "password");
  });

  // 6. Successful login
  it("should submit valid login credentials", async () => {
    const user = userEvent.setup();

    renderLogin();
    await user.type(screen.getByLabelText(/^email$/i), "sruti@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password123");

    await user.click(screen.getByRole("button", { name: /^login$/i }));

    // API integration will be tested after connecting the backend.
  });

  // 7. Login button loading state
  it("should show loading state during login", async () => {
    // We'll implement this test when API integration is added.
  });

  // 8. API error handling
  it("should display an error when login fails", async () => {
    // We'll implement this test when API integration is added.
  });

  // 9. Successful API response
  it("should handle successful login response", async () => {
    // We'll implement this test when API integration is added.
  });
});
