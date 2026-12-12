import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Register from "./Register";

describe("Register Component", () => {
  it("should display registration form fields", () => {
    render(<Register />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /register/i }),
    ).toBeInTheDocument();
  });

  it("should show validation errors when fields are empty", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it("should show an error for invalid email format", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByLabelText(/name/i), "Sruti");
    await user.type(screen.getByLabelText(/email/i), "invalid-email");
    await user.type(screen.getByLabelText(/password/i), "password123");

    await user.click(screen.getByRole("button", { name: /register/i }));

    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
  });

  it("should show an error for password shorter than 6 characters", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByLabelText(/name/i), "Sruti");
    await user.type(screen.getByLabelText(/email/i), "sruti@example.com");
    await user.type(screen.getByLabelText(/password/i), "123");

    await user.click(screen.getByRole("button", { name: /register/i }));

    expect(
      screen.getByText(/password must be at least 6 characters/i),
    ).toBeInTheDocument();
  });
});
