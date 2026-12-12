import { describe, it, expect } from "vitest";
import { store } from "./store";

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
