#!/usr/bin/env node
import { loadStructuredFile } from "./load.js";
import { verifyScenarioTrace } from "./oracle.js";
import type { EvidenceTrace, PagodaScenario } from "./types.js";

interface VerifyArgs {
  scenario?: string;
  trace?: string;
  json?: boolean;
}

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);

  if (command !== "verify") {
    usage();
    process.exitCode = 2;
    return;
  }

  const args = parseVerifyArgs(rest);

  if (!args.scenario || !args.trace) {
    usage();
    process.exitCode = 2;
    return;
  }

  const scenario = await loadStructuredFile<PagodaScenario>(args.scenario);
  const trace = await loadStructuredFile<EvidenceTrace>(args.trace);
  const result = verifyScenarioTrace(scenario, trace);

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`${result.status} ${result.scenario}`);
    for (const check of result.checks) {
      console.log(`- ${check.status} ${check.id}: ${check.message}`);
    }
  }

  process.exitCode = result.status === "PASS" ? 0 : 1;
}

function parseVerifyArgs(args: string[]): VerifyArgs {
  const parsed: VerifyArgs = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--scenario") parsed.scenario = args[++index];
    else if (arg === "--trace") parsed.trace = args[++index];
    else if (arg === "--json") parsed.json = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }

  return parsed;
}

function usage(): void {
  console.error(`Usage:\n  pagoda verify --scenario <scenario.pagoda.yaml> --trace <trace.json> [--json]`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
