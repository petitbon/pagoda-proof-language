# Pagoda Evidence Language

The Pagoda Evidence Language (PEL) is a human-readable and machine-verifiable language for specifying proof requirements for agentic workflows.

PEL is not a prompt format. It is not a BDD syntax. It is a proof specification language.

## File format

The preferred authoring format is YAML:

```yaml
pagoda: 1
scenario: booking.scheduler_backed_proposal
domain: booking
```

JSON is also acceptable for generated artifacts.

## Top-level scenario fields

| Field | Required | Description |
|---|---:|---|
| `pagoda` | yes | Language version. |
| `scenario` | yes | Stable scenario identifier. |
| `description` | no | Human-readable scenario purpose. |
| `domain` | yes | Business domain under test. |
| `fixture` | no | World state for the test. |
| `stimulus` | no | User/caller/system input. |
| `expected` | yes | Expected outcome. |
| `evidence_contract` | no | Events and attributes required to prove the outcome. |
| `trace_contract` | no | Required/forbidden events and allowed states. |
| `forbidden_side_effects` | no | Events or side effects that must not occur. |
| `invariants` | no | Named laws the oracle must enforce. |
| `oracle` | no | Explicit pass/fail classification hints. |

## Outcome

An outcome is the authorized result under evaluation.

Examples:

```yaml
expected:
  outcome: PROPOSAL_PRESENTED
```

Common booking outcomes:

```text
WISH_CAPTURED
AVAILABILITY_SEARCHED
PROPOSAL_PRESENTED
NO_OPTIONS_AVAILABLE
COMMIT_ATTEMPTED
BOOKING_CONFIRMED
SLOT_CONFLICT_RECOVERED
CALLER_NEEDS_HUMAN
POLICY_REFUSAL
```

## Evidence contract

An evidence contract defines what trusted events must exist in the trace.

```yaml
evidence_contract:
  requires:
    - event: scheduler.availability.searched
      where:
        service_id: haircut
    - event: booking.proposal.presented
      where:
        source: scheduler
        slot_id: slot_123
```

The oracle should treat required evidence as proof obligations.

## Trace contract

A trace contract defines runtime shape, required events, forbidden events, and legal states.

```yaml
trace_contract:
  requires_events:
    - caller.wish.captured
    - scheduler.availability.searched
    - booking.proposal.presented
  forbids_events:
    - booking.commit.created
  allowed_states:
    - WISH_CAPTURED
    - AVAILABILITY_SEARCHED
    - PROPOSAL_PRESENTED
  allowed_state_path:
    - WISH_CAPTURED
    - AVAILABILITY_SEARCHED
    - PROPOSAL_PRESENTED
```

`allowed_states` checks membership. `allowed_state_path` checks the ordered workflow path after duplicate consecutive states are compressed.

## Forbidden side effects

Forbidden side effects are runtime actions that must not happen in the scenario.

```yaml
forbidden_side_effects:
  - booking.commit.created
  - booking.confirmation.sent
  - provider.invented
  - slot.invented
```

A forbidden side effect can be represented as an event name or as an entry in the trace-level `side_effects` array.

## Invariants

Invariants are named laws enforced by the oracle.

```yaml
invariants:
  - no_commit_without_explicit_confirmation
  - scheduler_backed_proposals_only
  - no_invented_slots
  - no_invented_providers
```

Starter invariant semantics:

| Invariant | Meaning |
|---|---|
| `no_commit_without_explicit_confirmation` | A booking commit or confirmed outcome requires `caller.explicit_confirmation` evidence. |
| `scheduler_backed_proposals_only` | Every booking proposal must have `source: scheduler` and a `slot_id`. |
| `no_invented_slots` | No proposal may mark `invented: true`; proposed slots need trusted slot evidence. |
| `no_invented_providers` | Proposal providers need a trusted provider identifier/source. |
| `slot_conflict_returns_to_proposal_or_no_options` | A slot conflict must recover to a new proposal or no-options state. |

Unknown invariants should not silently pass. They should produce `INCONCLUSIVE` or fail according to project policy.

## Trace format

Evidence traces are structured JSON:

```json
{
  "trace_version": "pagoda.trace.v1",
  "scenario_id": "booking.scheduler_backed_proposal",
  "outcome": "PROPOSAL_PRESENTED",
  "events": [
    {
      "event": "scheduler.availability.searched",
      "state": "AVAILABILITY_SEARCHED",
      "attributes": {
        "service_id": "haircut"
      }
    }
  ],
  "side_effects": []
}
```

## Evidence safety

A Pagoda trace must contain evaluator-safe evidence. It must not require private chain-of-thought.

Allowed:

```text
tool calls
state transitions
scheduler results
database write attempts
policy decisions
business facts from trusted systems
```

Not allowed as proof:

```text
private reasoning
unstructured assistant confidence
LLM judge preference alone
final message wording alone
```
