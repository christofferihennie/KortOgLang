import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

const serverEnv = typeof process !== "undefined" ? process.env : {}

export const env = createEnv({
  server: {
    CLERK_SECRET_KEY: z.string().min(1),
  },

  /**
   * The prefix that client-side variables must have. This is enforced both at
   * a type-level and at runtime.
   */
  clientPrefix: "VITE_",

  client: {
    VITE_CONVEX_URL: z.url(),
    VITE_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  },

  /**
   * Client variables are statically replaced by Vite via `import.meta.env`,
   * while server variables are read from `process.env`.
   */
  runtimeEnvStrict: {
    CLERK_SECRET_KEY: serverEnv.CLERK_SECRET_KEY,
    VITE_CONVEX_URL: import.meta.env.VITE_CONVEX_URL,
    VITE_CLERK_PUBLISHABLE_KEY: import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
  },

  /**
   * Treat empty strings as undefined so missing values in `.env` files are
   * caught by validation and defaults can be applied.
   */
  emptyStringAsUndefined: true,

  skipValidation: serverEnv.SKIP_ENV_VALIDATION === "true",
})
