#!/usr/bin/env node
// intent-design CLI. The only command today is `studio`, which is what the
// intent repo's `open_studio` MCP tool spawns (optionally with INTENT_STUDIO_ENTRY
// pointing straight at this file).
import { existsSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
const command = argv[0];

if (command !== "studio") {
  console.error(
    `intent-design: unknown command "${command ?? ""}". Available: studio [--no-open] [--path <project-root>]`,
  );
  process.exit(1);
}

const noOpen = argv.includes("--no-open");
const pathIndex = argv.indexOf("--path");
const root = resolvePath(
  (pathIndex !== -1 && argv[pathIndex + 1]) ||
    process.env.INTENT_PROJECT_ROOT ||
    process.cwd(),
);

const { createServer } = await import("@intent/server");

// Static SPA dir: env override, else packages/studio/public next to this repo.
let staticDir;
if (process.env.INTENT_SPA_DIR && existsSync(resolvePath(process.env.INTENT_SPA_DIR, "index.html"))) {
  staticDir = process.env.INTENT_SPA_DIR;
} else {
  const candidate = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "packages", "studio", "public");
  if (existsSync(resolvePath(candidate, "index.html"))) staticDir = candidate;
}

const server = createServer({
  projectRoot: root,
  previewPort: 0,
  studioPort: 0,
  mcpPort: 0,
  ...(staticDir ? { staticDir } : {}),
});
const port = await server.start();
const token = server.getSessionToken();
const url = `http://127.0.0.1:${port}/#t=${token}`;
console.log(`Intent Studio running at ${url}`);

if (!noOpen) {
  const { spawn } = await import("node:child_process");
  const child =
    process.platform === "win32"
      ? spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" })
      : process.platform === "darwin"
        ? spawn("open", [url], { detached: true, stdio: "ignore" })
        : spawn("xdg-open", [url], { detached: true, stdio: "ignore" });
  child.unref();
}

// Keep alive until killed (open_studio terminates via .intent/runtime.json pid).
await new Promise(() => {});
