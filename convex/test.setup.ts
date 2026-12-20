/// <reference types="vite/client" />

const discoveredModules = import.meta.glob("./**/!(*.*.*)*.*s")

const hasGenerated = Object.keys(discoveredModules).some((path) =>
  path.includes("_generated")
)

// Allows `convex-test` to resolve the convex root before `pnpm convex:dev`
// generates `convex/_generated/`.
export const modules = hasGenerated
  ? discoveredModules
  : {
      ...discoveredModules,
      "./_generated/api.js": async () => ({}),
    }
