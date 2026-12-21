import { afterEach, describe, expect, it, vi } from "vitest"

describe("env", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
    vi.restoreAllMocks()
  })

  it("parses valid client environment variables", async () => {
    vi.stubEnv("VITE_CONVEX_URL", "https://example.convex.cloud")
    vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "pk_test_example")

    const { env } = await import("@/env")

    expect(env.VITE_CONVEX_URL).toBe("https://example.convex.cloud")
    expect(env.VITE_CLERK_PUBLISHABLE_KEY).toBe("pk_test_example")
  })

  it("throws when VITE_CONVEX_URL is not a valid URL", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubEnv("VITE_CONVEX_URL", "not-a-url")
    vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "pk_test_example")

    await expect(import("@/env")).rejects.toThrow(
      "Invalid environment variables"
    )
  })

  it("treats empty strings as undefined and fails validation", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubEnv("VITE_CONVEX_URL", "https://example.convex.cloud")
    vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "")

    await expect(import("@/env")).rejects.toThrow(
      "Invalid environment variables"
    )
  })

  it("throws when accessing a server-only variable on the client", async () => {
    vi.stubEnv("VITE_CONVEX_URL", "https://example.convex.cloud")
    vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "pk_test_example")

    const { env } = await import("@/env")

    expect(() => env.CLERK_SECRET_KEY).toThrow()
  })

  it("skips validation when SKIP_ENV_VALIDATION is true", async () => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "true")
    vi.stubEnv("VITE_CONVEX_URL", "not-a-url")
    vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "")

    const { env } = await import("@/env")

    expect(env.VITE_CONVEX_URL).toBe("not-a-url")
  })
})
