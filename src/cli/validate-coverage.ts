import { parseArgs } from "node:util";
import { coverageSummary } from "../core/summary.ts";
import { loadVancouverCoverage } from "../coverage/load.ts";
import { coverageReport } from "../coverage/vancouver.ts";
import { HOST_ZERO_EXPLANATIONS } from "../prose/host-zeroes.ts";

try {
  const { values } = parseArgs({
    options: { summary: { type: "boolean", default: false } },
    strict: true,
    allowPositionals: false,
  });
  const inputs = await loadVancouverCoverage();
  const report = coverageReport({ ...inputs, hostExplanations: HOST_ZERO_EXPLANATIONS });
  console.log(values.summary ? coverageSummary(report) : JSON.stringify(report, null, 2));
  if (report.gaps.length > 0) {
    console.error(`\n${report.gaps.length} coverage gap(s):\n${report.gaps.join("\n")}`);
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
