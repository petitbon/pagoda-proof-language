# Agent Guide

Use this repository as the source of truth for the Pagoda Proof Language starter.

## Non-negotiable rule

Correctness is proven by trusted evidence that an authorized outcome occurred without forbidden side effects, not by assistant wording.

## When editing

- Preserve Pagoda vocabulary: outcome, evidence contract, fixture contract, trace contract, state machine, invariant, forbidden side effect, oracle decision.
- Do not replace deterministic oracle checks with LLM-as-judge checks for core correctness.
- Keep scenario YAML human-readable and agent-readable.
- Keep runtime traces structured JSON.
- Treat `docs/PAGODA_EVIDENCE_LANGUAGE.md` as the language source of truth.
- Treat `src/oracle.ts` as a minimal reference implementation, not the full long-term architecture.

## Validation

Run:

```bash
npm test
npm run verify:example
```

Before changing language semantics, update:

- `docs/PAGODA_EVIDENCE_LANGUAGE.md`
- `schemas/pagoda-scenario.schema.json`
- examples under `examples/booking/`
- tests under `tests/`
