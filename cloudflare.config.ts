import { bindings, defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "kort-og-lang",
    compatibilityDate: "2026-12-20",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    env: {
      CLERK_SECRET_KEY: bindings.secret(),
    },
  },
})
