import { spawn } from "node:child_process";

function summarizeOutput(stdout, stderr) {
  const text = `${stdout ?? ""}\n${stderr ?? ""}`.replace(/\s+/g, " ").trim();
  return text.slice(0, 240) || null;
}

function runCommand({ cwd, command }) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      env: process.env
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", reject);
    child.on("close", (exitCode) => {
      resolve({
        command,
        exitCode: exitCode ?? 1,
        passed: exitCode === 0,
        stdout,
        stderr,
        summary: summarizeOutput(stdout, stderr)
      });
    });
  });
}

export async function runCompletionChecks({ cwd, commands = [] } = {}) {
  const results = [];
  for (const command of commands) {
    results.push(await runCommand({ cwd, command }));
  }

  return {
    passed: results.every((result) => result.passed),
    results
  };
}
