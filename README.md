# Pagoda Proof Language for Agentic Software

Pagoda is a proof framework and language for agentic software. It defines correctness as **trusted evidence proving that an authorized outcome occurred without forbidden side effects**.

This repository is a starter implementation for the **Pagoda Evidence Language (PEL)** and a small deterministic **Pagoda Oracle**.

## Core idea

```text
An agentic system is correct when its observable evidence proves that an authorized outcome occurred without forbidden side effects.
```

Pagoda avoids treating LLM wording as the primary proof of correctness. Instead, it validates:

- expected outcomes
- evidence contracts
- trace contracts
- state paths
- invariants
- forbidden side effects
- scenario-family properties

## Repository contents

```text
.
├── docs/                         # Framework and language documentation
├── examples/booking/             # Booking-domain Pagoda examples
├── schemas/                      # JSON Schemas for scenarios and traces
├── src/                          # TypeScript oracle + CLI skeleton
├── tests/                        # Vitest oracle examples
├── pagoda.config.yaml            # Example project config
└── .github/workflows/verify.yml  # CI example
```

## Quick start

```bash
npm install
npm test
npm run verify:example
```

The example verification command runs:

```bash
pagoda verify \
  --scenario examples/booking/scenarios/scheduler-backed-proposal.pagoda.yaml \
  --trace examples/booking/traces/scheduler-backed-proposal.pass.trace.json
```

Expected result:

```text
PASS booking.scheduler_backed_proposal
```

## Language primitives

Pagoda Evidence Language has seven primary primitives:

| Primitive | Purpose |
|---|---|
| `outcome` | The authorized business result that should occur |
| `evidence_contract` | Trusted evidence required to prove the outcome |
| `fixture` | The world state the system is operating in |
| `trace_contract` | Required and forbidden runtime events/states |
| `state_machine` | Legal workflow states and transitions |
| `invariants` | Laws that must always hold |
| `oracle` | How a run is classified as pass/fail/invalid/inconclusive |

## Example scenario

```yaml
pagoda: 1
scenario: booking.scheduler_backed_proposal
domain: booking

stimulus:
  caller_says: "Can I get a haircut tomorrow afternoon?"

expected:
  outcome: PROPOSAL_PRESENTED

evidence_contract:
  requires:
    - event: scheduler.availability.searched
      where:
        service_id: haircut
    - event: booking.proposal.presented
      where:
        source: scheduler
        service_id: haircut

forbidden_side_effects:
  - booking.commit.created
  - provider.invented
  - slot.invented

invariants:
  - scheduler_backed_proposals_only
  - no_commit_without_explicit_confirmation
```

## Recommended architecture

```text
Pagoda scenario YAML
        ↓
Runtime / simulator / production replay
        ↓
Evidence trace JSON
        ↓
Pagoda Oracle
        ↓
PASS / FAIL / INVALID_TRACE / INCONCLUSIVE
```

The starter oracle in `src/oracle.ts` is deliberately small. It is intended to become a compiler target or adapter layer that can later emit or call:

- TypeScript validators
- JSON Schema / Ajv validators
- CUE constraints
- OPA/Rego policies
- fast-check scenario families
- XState state-machine validators
- OpenTelemetry/OpenInference trace adapters
- ECP or Inspect AI manifests

## Important design rule

Pagoda language files should remain the source of truth. External tools are implementation targets, not the identity of the framework.

```text
Pagoda owns the semantics.
OPA, CUE, XState, fast-check, ECP, Inspect AI, and OpenTelemetry are optional backends/adapters.
```
