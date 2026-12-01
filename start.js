// Starts backend (API :3000) and frontend (React/Vite :5173) together: npm start
const { spawn } = require("child_process");
const path = require("path");
const run = (dir, args) => {
  const p = spawn(process.platform === "win32" ? "npm.cmd" : "npm", args, { cwd: path.join(__dirname, dir), stdio: "inherit", shell: process.platform === "win32" });
  p.on("exit", (c) => { if (c) process.exit(c); });
};
run("backend", ["start"]);
run("frontend", ["start"]);
