# Pagoda Framework

Pagoda is a framework for proving behavior in agentic software systems.

## Doctrine

```text
Correctness is proven by trusted evidence that an authorized outcome occurred without forbidden side effects, not by what an agent says.
```

This doctrine exists because LLM outputs are variable, persuasive, and often insufficient as proof. In an agentic product, the final message may be helpful, but it does not prove that the system obeyed business constraints.

## What Pagoda proves

Pagoda verifies that a runtime trace satisfies:

1. The expected outcome occurred.
2. Required evidence exists.
3. The trace followed allowed workflow states.
4. Forbidden side effects did not happen.
5. Invariants were preserved.
6. The run can be classified deterministically.

## What Pagoda does not rely on

Pagoda does not use private chain-of-thought as proof.

Pagoda does not treat exact natural-language output as the default correctness target.

Pagoda does not make LLM-as-judge the final authority for regulated, transactional, safety-critical, or business-critical outcomes.

## Core components

```text
Pagoda Framework
│
├── Pagoda Evidence Language
│   ├── outcomes
│   ├── evidence contracts
│   ├── fixture contracts
│   ├── trace contracts
│   ├── state machines
│   ├── invariants
│   └── scenario families
│
├── Pagoda Oracle
│   ├── validates trace shape
│   ├── validates required evidence
│   ├── validates state paths
│   ├── rejects forbidden side effects
│   ├── evaluates invariants
│   └── classifies runs
│
├── Pagoda Compiler
│   ├── TypeScript validators
│   ├── JSON Schema
│   ├── Rego policies
│   ├── XState machines
│   ├── fast-check properties
│   ├── ECP manifests
│   └── Inspect AI tasks
│
└── Runtime Adapters
    ├── local simulation harness
    ├── CI replay
    ├── coding-agent loop
    ├── production trace replay
    └── external eval runners
```

## Run classifications

| Classification | Meaning |
|---|---|
| `PASS` | Evidence proves the outcome and no forbidden side effects occurred. |
| `FAIL` | Evidence proves a violation, missing requirement, or forbidden side effect. |
| `INVALID_TRACE` | The trace is malformed or cannot be trusted as evidence. |
| `INCONCLUSIVE` | The trace is valid but insufficient for the oracle to prove pass or fail. |

## Why this is agent-native

Human-written code can be compiled. Agent-written behavior needs evidence constraints.

Pagoda gives coding agents a proof language they can read before modifying behavior:

```text
Do not create a new path unless it emits evidence.
Do not create a commit path unless confirmation evidence is required.
Do not let presentation text become proof of outcome.
Do not invent business facts not present in trusted evidence.
```
