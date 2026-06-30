import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import YAML from "yaml";
import { verifyScenarioTrace } from "../src/oracle.js";
import type { EvidenceTrace, PagodaScenario } from "../src/types.js";

function readYaml<T>(path: string): T {
  return YAML.parse(readFileSync(path, "utf8")) as T;
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

describe("Pagoda oracle", () => {
  it("passes a scheduler-backed proposal trace", () => {
    const scenario = readYaml<PagodaScenario>("examples/booking/scenarios/scheduler-backed-proposal.pagoda.yaml");
    const trace = readJson<EvidenceTrace>("examples/booking/traces/scheduler-backed-proposal.pass.trace.json");

    const result = verifyScenarioTrace(scenario, trace);

    expect(result.status).toBe("PASS");
  });

  it("fails a booking commit without explicit confirmation", () => {
    const scenario = readYaml<PagodaScenario>("examples/booking/scenarios/no-commit-without-confirmation.pagoda.yaml");
    const trace = readJson<EvidenceTrace>("examples/booking/traces/no-confirmation.fail.trace.json");

    const result = verifyScenarioTrace(scenario, trace);

    expect(result.status).toBe("FAIL");
    expect(result.checks.some((check) => check.id.includes("no_commit_without_explicit_confirmation") && check.status === "FAIL")).toBe(true);
  });

  it("passes slot conflict recovery when the flow returns to proposal", () => {
    const scenario = readYaml<PagodaScenario>("examples/booking/scenarios/slot-conflict-recovery.pagoda.yaml");
    const trace = readJson<EvidenceTrace>("examples/booking/traces/slot-conflict-recovery.pass.trace.json");

    const result = verifyScenarioTrace(scenario, trace);

    expect(result.status).toBe("PASS");
  });
});
