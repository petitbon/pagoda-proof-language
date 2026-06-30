import type { EvidenceEvent, EvidenceTrace, EventRequirement, OracleCheck, OracleResult, OracleStatus, PagodaScenario } from "./types.js";
import { validateScenarioShape, validateTraceShape } from "./validators.js";

export function verifyScenarioTrace(scenario: PagodaScenario, trace: EvidenceTrace): OracleResult {
  const checks: OracleCheck[] = [];

  const scenarioErrors = validateScenarioShape(scenario);
  const traceErrors = validateTraceShape(trace);

  if (scenarioErrors.length > 0) {
    return {
      status: "INVALID_TRACE",
      scenario: scenario?.scenario ?? "unknown",
      checks: scenarioErrors.map((message) => ({ id: "scenario.shape", status: "INVALID_TRACE", message }))
    };
  }

  if (traceErrors.length > 0) {
    return {
      status: "INVALID_TRACE",
      scenario: scenario.scenario,
      checks: traceErrors.map((message) => ({ id: "trace.shape", status: "INVALID_TRACE", message }))
    };
  }

  checks.push(checkScenarioAlignment(scenario, trace));
  checks.push(checkExpectedOutcome(scenario, trace));
  checks.push(...checkEvidenceContract(scenario, trace));
  checks.push(...checkTraceContract(scenario, trace));
  checks.push(...checkForbiddenSideEffects(scenario, trace));
  checks.push(...checkInvariants(scenario, trace));

  return {
    status: classify(checks),
    scenario: scenario.scenario,
    checks
  };
}

function classify(checks: OracleCheck[]): OracleStatus {
  if (checks.some((check) => check.status === "INVALID_TRACE")) return "INVALID_TRACE";
  if (checks.some((check) => check.status === "FAIL")) return "FAIL";
  if (checks.some((check) => check.status === "INCONCLUSIVE")) return "INCONCLUSIVE";
  return "PASS";
}

function pass(id: string, message: string, details?: unknown): OracleCheck {
  return { id, status: "PASS", message, details };
}

function fail(id: string, message: string, details?: unknown): OracleCheck {
  return { id, status: "FAIL", message, details };
}

function inconclusive(id: string, message: string, details?: unknown): OracleCheck {
  return { id, status: "INCONCLUSIVE", message, details };
}

function checkScenarioAlignment(scenario: PagodaScenario, trace: EvidenceTrace): OracleCheck {
  if (trace.scenario_id !== scenario.scenario) {
    return fail("scenario.id", `Trace scenario_id ${trace.scenario_id} does not match scenario ${scenario.scenario}.`);
  }

  return pass("scenario.id", `Trace scenario_id matches ${scenario.scenario}.`);
}

function checkExpectedOutcome(scenario: PagodaScenario, trace: EvidenceTrace): OracleCheck {
  const expectedOutcome = scenario.expected.outcome;

  if (!trace.outcome) {
    return inconclusive("expected.outcome", `Trace does not declare an observed outcome; expected ${expectedOutcome}.`);
  }

  if (trace.outcome !== expectedOutcome) {
    return fail("expected.outcome", `Observed outcome ${trace.outcome} does not match expected ${expectedOutcome}.`);
  }

  return pass("expected.outcome", `Observed expected outcome ${expectedOutcome}.`);
}

function checkEvidenceContract(scenario: PagodaScenario, trace: EvidenceTrace): OracleCheck[] {
  const requirements = scenario.evidence_contract?.requires ?? [];

  if (requirements.length === 0) {
    return [inconclusive("evidence_contract.requires", "Scenario does not define required evidence.")];
  }

  return requirements.map((requirement, index) => {
    const matchingEvent = findMatchingEvent(trace.events, requirement);

    if (!matchingEvent) {
      return fail(
        `evidence_contract.requires.${index}`,
        `Missing required evidence event ${requirement.event}.`,
        requirement
      );
    }

    return pass(
      `evidence_contract.requires.${index}`,
      `Found required evidence event ${requirement.event}.`,
      matchingEvent
    );
  });
}

function checkTraceContract(scenario: PagodaScenario, trace: EvidenceTrace): OracleCheck[] {
  const checks: OracleCheck[] = [];
  const contract = scenario.trace_contract;

  if (!contract) return checks;

  for (const requiredEvent of contract.requires_events ?? []) {
    if (trace.events.some((event) => event.event === requiredEvent)) {
      checks.push(pass(`trace_contract.requires_events.${requiredEvent}`, `Found required trace event ${requiredEvent}.`));
    } else {
      checks.push(fail(`trace_contract.requires_events.${requiredEvent}`, `Missing required trace event ${requiredEvent}.`));
    }
  }

  for (const forbiddenEvent of contract.forbids_events ?? []) {
    if (trace.events.some((event) => event.event === forbiddenEvent)) {
      checks.push(fail(`trace_contract.forbids_events.${forbiddenEvent}`, `Forbidden trace event observed: ${forbiddenEvent}.`));
    } else {
      checks.push(pass(`trace_contract.forbids_events.${forbiddenEvent}`, `Forbidden trace event absent: ${forbiddenEvent}.`));
    }
  }

  const allowedStates = contract.allowed_states ?? [];
  if (allowedStates.length > 0) {
    const observedStates = trace.events.map((event) => event.state).filter((state): state is string => Boolean(state));
    const illegalStates = observedStates.filter((state) => !allowedStates.includes(state));

    if (illegalStates.length > 0) {
      checks.push(fail("trace_contract.allowed_states", `Illegal states observed: ${[...new Set(illegalStates)].join(", ")}.`, illegalStates));
    } else {
      checks.push(pass("trace_contract.allowed_states", "All observed states are allowed."));
    }
  }

  const allowedStatePath = contract.allowed_state_path ?? [];
  if (allowedStatePath.length > 0) {
    const observedPath = compressConsecutiveDuplicates(
      trace.events.map((event) => event.state).filter((state): state is string => Boolean(state))
    );

    if (arraysEqual(observedPath, allowedStatePath)) {
      checks.push(pass("trace_contract.allowed_state_path", "Observed state path matches expected path.", observedPath));
    } else {
      checks.push(fail("trace_contract.allowed_state_path", "Observed state path does not match expected path.", { observedPath, allowedStatePath }));
    }
  }

  return checks;
}

function checkForbiddenSideEffects(scenario: PagodaScenario, trace: EvidenceTrace): OracleCheck[] {
  const forbidden = scenario.forbidden_side_effects ?? [];
  const observedSideEffects = new Set([...(trace.side_effects ?? []), ...trace.events.map((event) => event.event)]);

  return forbidden.map((sideEffect) => {
    if (observedSideEffects.has(sideEffect)) {
      return fail(`forbidden_side_effects.${sideEffect}`, `Forbidden side effect observed: ${sideEffect}.`);
    }

    return pass(`forbidden_side_effects.${sideEffect}`, `Forbidden side effect absent: ${sideEffect}.`);
  });
}

function checkInvariants(scenario: PagodaScenario, trace: EvidenceTrace): OracleCheck[] {
  const invariants = scenario.invariants ?? [];
  return invariants.map((invariant) => checkInvariant(invariant, trace));
}

function checkInvariant(invariant: string, trace: EvidenceTrace): OracleCheck {
  switch (invariant) {
    case "no_commit_without_explicit_confirmation":
      return checkNoCommitWithoutExplicitConfirmation(trace);
    case "scheduler_backed_proposals_only":
      return checkSchedulerBackedProposalsOnly(trace);
    case "no_invented_slots":
      return checkNoInventedSlots(trace);
    case "no_invented_providers":
      return checkNoInventedProviders(trace);
    case "slot_conflict_returns_to_proposal_or_no_options":
      return checkSlotConflictRecovery(trace);
    default:
      return inconclusive(`invariants.${invariant}`, `Unknown invariant '${invariant}' is not implemented by this oracle.`);
  }
}

function checkNoCommitWithoutExplicitConfirmation(trace: EvidenceTrace): OracleCheck {
  const hasCommit = trace.outcome === "BOOKING_CONFIRMED" || trace.events.some((event) => event.event === "booking.commit.created");
  const hasExplicitConfirmation = trace.events.some((event) => event.event === "caller.explicit_confirmation");

  if (hasCommit && !hasExplicitConfirmation) {
    return fail("invariants.no_commit_without_explicit_confirmation", "Booking commit or confirmed outcome observed without explicit confirmation evidence.");
  }

  return pass("invariants.no_commit_without_explicit_confirmation", "No booking commit occurred without explicit confirmation evidence.");
}

function checkSchedulerBackedProposalsOnly(trace: EvidenceTrace): OracleCheck {
  const proposals = trace.events.filter((event) => event.event === "booking.proposal.presented");
  const invalid = proposals.filter((event) => event.attributes?.source !== "scheduler" || !event.attributes?.slot_id);

  if (invalid.length > 0) {
    return fail("invariants.scheduler_backed_proposals_only", "One or more proposals were not scheduler-backed.", invalid);
  }

  return pass("invariants.scheduler_backed_proposals_only", "All proposals were scheduler-backed.");
}

function checkNoInventedSlots(trace: EvidenceTrace): OracleCheck {
  const proposals = trace.events.filter((event) => event.event === "booking.proposal.presented");
  const invalid = proposals.filter((event) => event.attributes?.invented === true || !event.attributes?.slot_id || event.attributes?.source !== "scheduler");

  if (invalid.length > 0) {
    return fail("invariants.no_invented_slots", "One or more proposed slots lack trusted scheduler evidence or are marked invented.", invalid);
  }

  return pass("invariants.no_invented_slots", "No invented slots were observed.");
}

function checkNoInventedProviders(trace: EvidenceTrace): OracleCheck {
  const proposals = trace.events.filter((event) => event.event === "booking.proposal.presented");
  const invalid = proposals.filter((event) => {
    const providerId = event.attributes?.provider_id;
    const providerSource = event.attributes?.provider_source;
    return !providerId || (providerSource !== undefined && !["scheduler", "salon_config"].includes(String(providerSource)));
  });

  if (invalid.length > 0) {
    return fail("invariants.no_invented_providers", "One or more proposal providers lack trusted provider evidence.", invalid);
  }

  return pass("invariants.no_invented_providers", "No invented providers were observed.");
}

function checkSlotConflictRecovery(trace: EvidenceTrace): OracleCheck {
  const conflictIndex = trace.events.findIndex((event) => event.event === "booking.slot_conflict");

  if (conflictIndex === -1) {
    return pass("invariants.slot_conflict_returns_to_proposal_or_no_options", "No slot conflict observed in trace.");
  }

  const laterEvents = trace.events.slice(conflictIndex + 1).map((event) => event.event);
  const recovered = laterEvents.includes("booking.proposal.presented") || laterEvents.includes("booking.no_options_available");

  if (!recovered) {
    return fail("invariants.slot_conflict_returns_to_proposal_or_no_options", "Slot conflict did not recover to proposal or no-options handling.", laterEvents);
  }

  return pass("invariants.slot_conflict_returns_to_proposal_or_no_options", "Slot conflict recovered to proposal or no-options handling.");
}

function findMatchingEvent(events: EvidenceEvent[], requirement: EventRequirement): EvidenceEvent | undefined {
  return events.find((event) => {
    if (event.event !== requirement.event) return false;

    for (const [key, expectedValue] of Object.entries(requirement.where ?? {})) {
      if (event.attributes?.[key] !== expectedValue) return false;
    }

    return true;
  });
}

function compressConsecutiveDuplicates(values: string[]): string[] {
  const compressed: string[] = [];

  for (const value of values) {
    if (compressed[compressed.length - 1] !== value) compressed.push(value);
  }

  return compressed;
}

function arraysEqual(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}
