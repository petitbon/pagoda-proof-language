# Using Pagoda With Coding Agents

Pagoda should guide coding agents before, during, and after code changes.

## Before coding

The agent should load the relevant Pagoda files:

```text
examples/booking/domain.pagoda.yaml
examples/booking/state-machine.pagoda.yaml
examples/booking/invariants.pagoda.yaml
examples/booking/scenarios/*.pagoda.yaml
```

The agent should identify affected outcomes, evidence contracts, trace contracts, and invariants.

## During coding

The agent should treat Pagoda files like compiler constraints:

```text
Do not create a booking path that lacks explicit confirmation evidence.
Do not present a slot unless scheduler-backed evidence exists.
Do not invent providers, prices, services, or availability.
Do not bypass conflict recovery state paths.
Do not rely on assistant wording as proof of business outcome.
```

## After coding

Run:

```bash
npm test
npm run verify:example
```

For real projects, add commands that replay actual traces:

```bash
pagoda verify --scenario pagoda/booking/scenarios/*.pagoda.yaml --trace runs/latest/*.trace.json
```

## Agent report format

A useful coding-agent final report should include:

```text
Changed behavior:
Validated Pagoda scenarios:
Invariant impact:
New or changed evidence emitted:
Known gaps:
```
