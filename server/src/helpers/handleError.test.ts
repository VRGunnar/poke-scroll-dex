import axios from "axios";
import { GraphQLError } from "graphql";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleError } from "./handleError";

describe("handleError", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("throws hard error when nullish", () => {
    expect(() => handleError(null)).toThrowError(
      "Unrecoverable error!! Error is null!",
    );
  });

  it("maps axios 404 to NOT_FOUND", () => {
    vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

    const run = () => handleError({ response: { status: 404 } } as any);

    expect(run).toThrow(GraphQLError);
    expect(run).toThrowError("Pokemon not found");
    try {
      run();
    } catch (error) {
      expect((error as GraphQLError).extensions.code).toBe("NOT_FOUND");
    }
  });

  it("maps axios 5xx to UPSTREAM_API_ERROR", () => {
    vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

    const run = () => handleError({ response: { status: 503 } } as any);

    expect(run).toThrowError("Pokemon API unavailable");
    try {
      run();
    } catch (error) {
      expect((error as GraphQLError).extensions.code).toBe(
        "UPSTREAM_API_ERROR",
      );
    }
  });

  it("maps unknown errors to INTERNAL_SERVER_ERROR", () => {
    vi.spyOn(axios, "isAxiosError").mockReturnValue(false);

    const run = () => handleError(new Error("boom"));

    expect(run).toThrowError("Unexpected server error");
    try {
      run();
    } catch (error) {
      expect((error as GraphQLError).extensions.code).toBe(
        "INTERNAL_SERVER_ERROR",
      );
    }
  });
});
