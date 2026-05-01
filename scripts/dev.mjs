import { spawn } from "node:child_process";

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

const processes = [
  spawn(npmCmd, ["run", "dev:api"], { stdio: "inherit" }),
  spawn(npmCmd, ["run", "dev:web"], { stdio: "inherit" })
];

let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of processes) {
    if (child.killed) continue;
    try {
      child.kill("SIGINT");
    } catch {
      // ignore
    }
  }

  // Ensure this wrapper exits even if children ignore the signal.
  const timer = setTimeout(() => process.exit(exitCode), 1500);
  // @ts-ignore - unref exists on Node timers
  timer.unref?.();
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

for (const child of processes) {
  child.on("exit", (code) => {
    if (shuttingDown) return;
    shutdown(typeof code === "number" ? code : 1);
  });
}

