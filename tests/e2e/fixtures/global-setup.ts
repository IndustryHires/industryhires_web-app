import { execFileSync } from "node:child_process";
import path from "node:path";
import { SEED_MANIFEST_PATH } from "./seed";

export default async function globalSetup() {
  const backendDir = path.resolve(
    process.cwd(),
    process.env.E2E_BACKEND_DIR ?? "../IndustryHires",
  );
  const dbUrl =
    process.env.E2E_DATABASE_URL ??
    "postgresql://industryhires:industryhires@localhost:5433/industryhires_test?schema=public";

  if (!dbUrl.includes("industryhires_test")) {
    throw new Error(
      "Safety guard: E2E globalSetup refuses to run against a non-test database.",
    );
  }

  const tsxBin =
    process.platform === "win32"
      ? path.join(backendDir, "node_modules", ".bin", "tsx.cmd")
      : path.join(backendDir, "node_modules", ".bin", "tsx");

  execFileSync(
    tsxBin,
    ["scripts/seed-e2e.ts", "--manifest", SEED_MANIFEST_PATH],
    {
      cwd: backendDir,
      stdio: "inherit",
      shell: process.platform === "win32",
      env: {
        ...process.env,
        NODE_ENV: "test",
        DATABASE_URL: dbUrl,
        DIRECT_URL: dbUrl,
        ADMIN_SEED_EMAIL: "admin@industryhires.local",
        ADMIN_SEED_PASSWORD: "ChangeMeAdmin123!",
      },
    },
  );
}
