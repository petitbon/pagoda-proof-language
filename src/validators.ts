import type { EvidenceTrace, PagodaScenario } from "./types.js";

export function validateScenarioShape(input: unknown): string[] {
  const errors: string[] = [];
  const scenario = input as Partial<PagodaScenario>;

  if (!scenario || typeof scenario !== "object") errors.push("Scenario must be an object.");
  if (typeof scenario.pagoda !== "number") errors.push("Scenario must include numeric pagoda version.");
  if (typeof scenario.scenario !== "string" || scenario.scenario.length === 0) errors.push("Scenario must include scenario id.");
  if (typeof scenario.domain !== "string" || scenario.domain.length === 0) errors.push("Scenario must include domain.");
  if (!scenario.expected || typeof scenario.expected.outcome !== "string") errors.push("Scenario must include expected.outcome.");

  return errors;
}

export function validateTraceShape(input: unknown): string[] {
  const errors: string[] = [];
  const trace = input as Partial<EvidenceTrace>;

  if (!trace || typeof trace !== "object") errors.push("Trace must be an object.");
  if (typeof trace.trace_version !== "string") errors.push("Trace must include trace_version.");
  if (typeof trace.scenario_id !== "string") errors.push("Trace must include scenario_id.");
  if (!Array.isArray(trace.events)) errors.push("Trace must include events array.");

  if (Array.isArray(trace.events)) {
    trace.events.forEach((event, index) => {
      if (!event || typeof event !== "object") errors.push(`Trace event ${index} must be an object.`);
      if (typeof event.event !== "string" || event.event.length === 0) errors.push(`Trace event ${index} must include event name.`);
      if (event.attributes !== undefined && (typeof event.attributes !== "object" || event.attributes === null || Array.isArray(event.attributes))) {
        errors.push(`Trace event ${index} attributes must be an object when present.`);
      }
    });
  }

  return errors;
}
