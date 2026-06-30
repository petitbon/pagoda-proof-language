# Compiler Targets

Pagoda should eventually compile its source language into multiple execution targets.

## TypeScript

Generate TypeScript validators and oracle functions for runtime and CI.

Example target:

```text
src/generated/booking.invariants.ts
```

## JSON Schema

Generate schemas for scenario and trace validation.

Example target:

```text
schemas/generated/booking.trace.schema.json
```

## OPA/Rego

Generate policies for invariant and forbidden-side-effect checks.

Example target:

```rego
package pagoda.booking

deny[msg] {
  input.outcome == "BOOKING_CONFIRMED"
  not input.evidence.explicit_confirmation_observed
  msg := "Booking confirmed without explicit confirmation evidence"
}
```

## CUE

Generate rich structural constraints for evidence contracts and fixtures.

## XState

Generate executable state machines and transition validators.

## fast-check

Generate property-based scenario families.

Example property:

```text
For all caller wishes that resolve to bookable services, proposals must be scheduler-backed and must not commit without explicit confirmation.
```

## OpenTelemetry / OpenInference

Generate trace adapters that project runtime spans into Pagoda evidence traces.

## ECP / Inspect AI

Generate runner manifests/tasks that use Pagoda as the scorer/oracle.
