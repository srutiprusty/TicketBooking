import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { store } from "../redux/store";
import authReducer, {
  loginUser,
  registerUser,
  logout,
  authListenerMiddleware,
} from "../redux/authSlice";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(authListenerMiddleware.middleware),
  });

describe("Redux Store", () => {
  it("should contain the auth reducer", () => {
    const state = store.getState();

    expect(state).toHaveProperty("auth");
  });

  it("should initialize the auth state correctly", () => {
    const state = store.getState().auth;

    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });
});

describe("Auth Slice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("should return the initial state", () => {
    const state = authReducer(undefined, { type: "unknown" });

    expect(state).toEqual(
      expect.objectContaining({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      }),
    );
  });

  it("should handle successful user login", async () => {
    const response = {
      data: {
        success: true,
        data: {
          token: "user-token",
          user: {
            _id: "user123",
            name: "Test User",
            email: "user@example.com",
            role: "user",
          },
        },
      },
    };

    api.post.mockResolvedValue(response);

    const store = createTestStore();

    await store.dispatch(
      loginUser({
        email: "user@example.com",
        password: "Password123",
      }),
    );

    expect(store.getState().auth.user.role).toBe("user");
    expect(store.getState().auth.token).toBe("user-token");
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.loading).toBe(false);
  });

  it("should handle successful admin login", async () => {
    api.post.mockResolvedValue({
      data: {
        success: true,
        data: {
          token: "admin-token",
          user: {
            _id: "admin123",
            name: "Admin",
            email: "admin@example.com",
            role: "admin",
          },
        },
      },
    });

    const store = createTestStore();

    await store.dispatch(
      loginUser({
        email: "admin@example.com",
        password: "Password123",
      }),
    );

    expect(store.getState().auth.user.role).toBe("admin");
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it("should handle login failure", async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          message: "Invalid email or password.",
        },
      },
    });

    const store = createTestStore();

    await store.dispatch(
      loginUser({
        email: "user@example.com",
        password: "wrongpassword",
      }),
    );

    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.token).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.error).toBe("Invalid email or password.");
  });

  it("should handle successful registration", async () => {
    api.post.mockResolvedValue({
      data: {
        success: true,
        data: {
          user: {
            _id: "user123",
            name: "Test User",
            email: "user@example.com",
            role: "user",
          },
        },
      },
    });

    const store = createTestStore();

    await store.dispatch(
      registerUser({
        name: "Test User",
        email: "user@example.com",
        password: "Password123",
      }),
    );

    expect(api.post).toHaveBeenCalled();
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it("should handle registration failure", async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          message: "Email is already registered.",
        },
      },
    });

    const store = createTestStore();

    await store.dispatch(
      registerUser({
        name: "Test User",
        email: "user@example.com",
        password: "Password123",
      }),
    );

    expect(store.getState().auth.error).toBe("Email is already registered.");
  });

  it("should clear authentication state on logout", async () => {
    const loggedInState = {
      user: {
        _id: "admin123",
        name: "Admin",
        email: "admin@example.com",
        role: "admin",
      },
      token: "admin-token",
      isAuthenticated: true,
      loading: false,
      error: null,
    };

    const state = authReducer(loggedInState, logout());

    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.error).toBeNull();
  });

  it("should set loading state while login is pending", () => {
    const state = authReducer(undefined, {
      type: loginUser.pending.type,
    });

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it("should set loading state while registration is pending", () => {
    const state = authReducer(undefined, {
      type: registerUser.pending.type,
    });

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it("should persist token and user after successful login", async () => {
    const user = {
      _id: "user123",
      name: "Test User",
      email: "user@example.com",
      role: "user",
    };

    api.post.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: "test-token",
          user,
        },
      },
    });

    const store = createTestStore();

    await store.dispatch(
      loginUser({
        email: "user@example.com",
        password: "Password123",
      }),
    );

    expect(localStorage.getItem("token")).toBe("test-token");
    expect(JSON.parse(localStorage.getItem("user"))).toEqual(user);
  });

  it("should remove token and user from localStorage on logout", () => {
    localStorage.setItem("token", "test-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        _id: "user123",
        name: "Test User",
        email: "user@example.com",
        role: "user",
      }),
    );

    const store = createTestStore();

    store.dispatch(logout());

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
