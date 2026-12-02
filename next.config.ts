import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// The commit this build came from, shown in the page's telemetry strip and linked to GitHub.
function buildSha() {
  const v = process.env.VERCEL_GIT_COMMIT_SHA;
  if (v) return v.slice(0, 7);
  try { return execSync("git rev-parse --short=7 HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "local"; }
}

const config: NextConfig = { output: "export", images: { unoptimized: true }, reactStrictMode: true, devIndicators: false, env: { NEXT_PUBLIC_BUILD: buildSha() } };
export default config;
