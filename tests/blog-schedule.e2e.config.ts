import type { E2EConfig } from "e2e";
import { web } from "@e2e-dev/web";

export default {
  tests: "blog-schedule-e2e/**/*.e2e.ts",
  timeout: 60_000,
  assertionTimeout: 10_000,
  workers: 1,
  targets: [{
    name: "chromium",
    engine: web({ browser: "chromium" }),
    app: {
      url: "http://127.0.0.1:43193",
      command: {
        executable: "node",
        args: ["blog-schedule-e2e/fixture-server.mjs"],
        reuseExisting: false,
        log: ".e2e/logs/blog-schedule-fixture.log",
      },
    },
  }],
} satisfies E2EConfig;
