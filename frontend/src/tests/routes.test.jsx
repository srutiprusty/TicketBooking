import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import PublicRoute from "../components/common/PublicRoute";

const renderProtectedRoute = (authState, allowedRoles, initialPath) => {
  const store = configureStore({
    reducer: {
      auth: (state = authState) => state,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<h1>Home Page</h1>} />
          <Route path="/login" element={<h1>Login Page</h1>} />

          <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
            <Route path="/protected" element={<h1>Protected Page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe("ProtectedRoute Component", () => {
  it("should redirect unauthenticated users to login", () => {
    renderProtectedRoute(
      { isAuthenticated: false, user: null },
      ["user"],
      "/protected",
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("should allow authenticated users with the correct role", () => {
    renderProtectedRoute(
      { isAuthenticated: true, user: { role: "user" } },
      ["user"],
      "/protected",
    );

    expect(screen.getByText("Protected Page")).toBeInTheDocument();
  });

  it("should deny users with the wrong role", () => {
    renderProtectedRoute(
      { isAuthenticated: true, user: { role: "user" } },
      ["admin"],
      "/protected",
    );

    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("should allow admins with the correct role", () => {
    renderProtectedRoute(
      { isAuthenticated: true, user: { role: "admin" } },
      ["admin"],
      "/protected",
    );

    expect(screen.getByText("Protected Page")).toBeInTheDocument();
  });

  it("should allow any authenticated user when allowedRoles is not provided", () => {
    renderProtectedRoute(
      { isAuthenticated: true, user: { role: "user" } },
      undefined,
      "/protected",
    );

    expect(screen.getByText("Protected Page")).toBeInTheDocument();
  });
});

const renderPublicRoute = (authState, initialPath) => {
  const store = configureStore({
    reducer: {
      auth: (state = authState) => state,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/home" element={<h1>Home Page</h1>} />
          <Route path="/admin" element={<h1>Admin Dashboard</h1>} />

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<h1>Login Page</h1>} />
            <Route path="/register" element={<h1>Register Page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe("PublicRoute Component", () => {
  it("should allow unauthenticated users to access login", () => {
    renderPublicRoute({ isAuthenticated: false, user: null }, "/login");

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("should allow unauthenticated users to access register", () => {
    renderPublicRoute({ isAuthenticated: false, user: null }, "/register");

    expect(screen.getByText("Register Page")).toBeInTheDocument();
  });

  it("should redirect authenticated users to home", () => {
    renderPublicRoute(
      { isAuthenticated: true, user: { role: "user" } },
      "/login",
    );

    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("should redirect authenticated admins to admin dashboard", () => {
    renderPublicRoute(
      { isAuthenticated: true, user: { role: "admin" } },
      "/register",
    );

    expect(screen.getByText("Admin Dashboard")).toBeInTheDocument();
  });
});
