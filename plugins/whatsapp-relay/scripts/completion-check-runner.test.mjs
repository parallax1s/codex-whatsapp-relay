import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { runCompletionChecks } from "./completion-check-runner.mjs";

test("runCompletionChecks marks all commands as passing when exit code is zero", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "relay-checks-pass-"));
  try {
    const result = await runCompletionChecks({
      cwd: dir,
      commands: ["node -e \"process.exit(0)\""]
    });

    assert.equal(result.passed, true);
    assert.equal(result.results.length, 1);
    assert.equal(result.results[0].passed, true);
    assert.equal(result.results[0].exitCode, 0);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("runCompletionChecks reports failing commands and keeps summaries compact", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "relay-checks-fail-"));
  try {
    const result = await runCompletionChecks({
      cwd: dir,
      commands: [
        "node -e \"console.log('ok')\"",
        "node -e \"console.error('boom failure line'); process.exit(3)\""
      ]
    });

    assert.equal(result.passed, false);
    assert.equal(result.results.length, 2);
    assert.equal(result.results[0].passed, true);
    assert.equal(result.results[1].passed, false);
    assert.equal(result.results[1].exitCode, 3);
    assert.match(result.results[1].summary, /boom failure line/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
