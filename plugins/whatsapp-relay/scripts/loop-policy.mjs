export function evaluateLoopPolicy({
  mode = "off",
  defaultPrompt = "continue",
  checksPassed = true,
  failedChecks = []
} = {}) {
  switch (mode) {
    case "off":
      return { action: "stop" };
    case "infinite":
      return { action: "continue_with_prompt", prompt: defaultPrompt };
    case "await":
      return { action: "wait_for_reply" };
    case "checks":
      return checksPassed
        ? { action: "stop" }
        : {
            action: "report_check_failures_and_continue",
            failures: failedChecks,
            prompt: defaultPrompt
          };
    default:
      throw new Error(`Unsupported loop mode: ${mode}`);
  }
}
