import test from "node:test";
import assert from "node:assert/strict";

import { evaluateLoopPolicy } from "./loop-policy.mjs";

test("evaluateLoopPolicy returns stop for off mode", () => {
  assert.deepEqual(
    evaluateLoopPolicy({
      mode: "off",
      runResult: { terminal: true }
    }),
    { action: "stop" }
  );
});

test("evaluateLoopPolicy returns continue_with_prompt for infinite mode", () => {
  assert.deepEqual(
    evaluateLoopPolicy({
      mode: "infinite",
      runResult: { terminal: true },
      defaultPrompt: "keep going"
    }),
    {
      action: "continue_with_prompt",
      prompt: "keep going"
    }
  );
});

test("evaluateLoopPolicy returns wait_for_reply for await mode", () => {
  assert.deepEqual(
    evaluateLoopPolicy({
      mode: "await",
      runResult: { terminal: true }
    }),
    { action: "wait_for_reply" }
  );
});

test("evaluateLoopPolicy returns stop when completion checks pass", () => {
  assert.deepEqual(
    evaluateLoopPolicy({
      mode: "checks",
      runResult: { terminal: true },
      checksPassed: true
    }),
    { action: "stop" }
  );
});

test("evaluateLoopPolicy returns report_check_failures_and_continue when checks fail", () => {
  const failures = [
    { command: "npm test", passed: false, exitCode: 1, summary: "tests failed" }
  ];

  assert.deepEqual(
    evaluateLoopPolicy({
      mode: "checks",
      runResult: { terminal: true },
      checksPassed: false,
      failedChecks: failures,
      defaultPrompt: "fix the failing checks"
    }),
    {
      action: "report_check_failures_and_continue",
      failures,
      prompt: "fix the failing checks"
    }
  );
});
