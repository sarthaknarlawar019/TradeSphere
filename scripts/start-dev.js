const { spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const net = require("node:net");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const apps = [
  { name: "Backend", directory: "backend", port: 3002, entry: "index.js", args: [] },
  ...[
    { name: "Frontend", directory: "frontend", port: 3001, openBrowser: true },
    { name: "Dashboard", directory: "dashboard", port: 3000 },
  ].map((app) => ({
    ...app,
    entry: "node_modules/react-scripts/bin/react-scripts.js",
    args: ["start"],
  })),
];
const children = new Set();
let stopping = false;

function stop(exitCode) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) child.kill();
}

function startApp(app) {
  const cwd = path.join(root, app.directory);
  const child = spawn(process.execPath, [path.join(cwd, app.entry), ...app.args], {
    cwd,
    env: { ...process.env, PORT: String(app.port), BROWSER: app.openBrowser ? process.env.BROWSER || "" : "none" },
    stdio: "inherit",
  });

  children.add(child);
  child.once("error", (error) => {
    console.error(`${app.name} could not start: ${error.message}`);
    if (app.directory !== "backend") stop(1);
    else process.exitCode = 1;
  });
  child.once("exit", (code) => {
    children.delete(child);
    if (!stopping) {
      console.error(`${app.name} stopped${code === null ? "" : ` with code ${code}`}.`);
      if (app.directory !== "backend") stop(1);
      else {
        process.exitCode = 1;
        console.error("The home page is still available. Restart TradeSphere after restoring the API.");
      }
    }
  });
}

function portInUse(port, host) {
  return new Promise((resolve) => {
    const socket = net.connect(port, host);
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => resolve(false));
  });
}

async function checkPort(app) {
  const used = await Promise.all(["127.0.0.1", "::1"].map((host) => portInUse(app.port, host)));
  if (used.some(Boolean)) {
    throw new Error(`Port ${app.port} is already in use. Stop the process on that port before starting ${app.name}.`);
  }
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", (error) => {
      reject(error.code === "EADDRINUSE"
        ? new Error(`Port ${app.port} is already in use. Stop the process on that port before starting ${app.name}.`)
        : error);
    });
    server.listen(app.port, () => server.close(resolve));
  });
}

async function start() {
  for (const app of apps) {
    if (!existsSync(path.join(root, app.directory, "node_modules"))) {
      throw new Error(`Install dependencies in ${app.directory} with npm ci before starting TradeSphere.`);
    }
  }
  await Promise.all(apps.map(checkPort));
  if (stopping) return;
  for (const app of apps) startApp(app);
}

process.once("SIGINT", () => stop(0));
process.once("SIGTERM", () => stop(0));
start().catch((error) => {
  console.error(error.message);
  stop(1);
});
