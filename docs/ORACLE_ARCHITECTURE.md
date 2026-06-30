# Pagoda Oracle Architecture

The Pagoda Oracle deterministically classifies a runtime trace against a Pagoda scenario.

## Inputs

```text
Pagoda scenario YAML
Evidence trace JSON
Optional fixture/domain/state-machine files
```

## Output

```json
{
  "status": "PASS",
  "scenario": "booking.scheduler_backed_proposal",
  "checks": [
    {
      "id": "expected.outcome",
      "status": "PASS",
      "message": "Observed expected outcome PROPOSAL_PRESENTED"
    }
  ]
}
```

## Pipeline

```text
1. Load scenario
2. Load trace
3. Validate trace shape
4. Check scenario/trace ID alignment
5. Check expected outcome
6. Check required evidence
7. Check trace contract
8. Check state path
9. Check forbidden side effects
10. Check invariants
11. Classify run
```

## Classification semantics

- Any malformed trace: `INVALID_TRACE`
- Any hard violation: `FAIL`
- Unknown invariant or insufficient proof: `INCONCLUSIVE`
- All required proof obligations satisfied: `PASS`

## Implementation targets

The starter TypeScript implementation is intentionally simple. Longer term, Pagoda can compile or delegate checks to specialized tools:

| Concern | Suggested target |
|---|---|
| Runtime type safety | Zod or TypeScript validators |
| Portable JSON validation | JSON Schema / Ajv |
| Rich data constraints | CUE |
| Policy/invariants | OPA/Rego |
| Scenario families | fast-check |
| State machines | XState / @xstate/graph |
| Trace ingestion | OpenTelemetry / OpenInference |
| Eval runners | ECP / Inspect AI / Vitest |

## Oracle principle

External tools may execute checks, but Pagoda owns the semantics.

```text
Tools are compiler targets.
Pagoda language is the source of truth.
```
