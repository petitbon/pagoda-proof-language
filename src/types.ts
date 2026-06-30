export type OracleStatus = "PASS" | "FAIL" | "INVALID_TRACE" | "INCONCLUSIVE";

export interface PagodaScenario {
  pagoda: number;
  scenario: string;
  description?: string;
  domain: string;
  fixture?: Record<string, unknown>;
  stimulus?: Record<string, unknown>;
  expected: {
    outcome: string;
    [key: string]: unknown;
  };
  evidence_contract?: {
    requires?: EventRequirement[];
    [key: string]: unknown;
  };
  trace_contract?: {
    requires_events?: string[];
    forbids_events?: string[];
    allowed_states?: string[];
    allowed_state_path?: string[];
    [key: string]: unknown;
  };
  forbidden_side_effects?: string[];
  invariants?: string[];
  oracle?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface EventRequirement {
  event: string;
  where?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface EvidenceTrace {
  trace_version: string;
  scenario_id: string;
  run_id?: string;
  outcome?: string;
  events: EvidenceEvent[];
  side_effects?: string[];
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface EvidenceEvent {
  event: string;
  state?: string;
  timestamp?: string;
  attributes?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface OracleCheck {
  id: string;
  status: OracleStatus;
  message: string;
  details?: unknown;
}

export interface OracleResult {
  status: OracleStatus;
  scenario: string;
  checks: OracleCheck[];
}
