// Oberflächen-Tests (Vitest + jsdom). Die Seiten laufen mit dem Ersatz-Motor
// aus src/api.ts (ohne Tauri). Tests liegen in tests/oberflaeche/.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/oberflaeche/vorbereiten.ts"],
    restoreMocks: true,
  },
});
