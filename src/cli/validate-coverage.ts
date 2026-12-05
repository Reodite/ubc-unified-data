import { loadVancouverCoverage } from "../coverage/load.ts";
import { coverageReport } from "../coverage/vancouver.ts";

try {
  const report = coverageReport(await loadVancouverCoverage());
  console.log(JSON.stringify(report, null, 2));
  if (report.gaps.length > 0) {
    console.error(`\n${report.gaps.length} coverage gap(s):\n${report.gaps.join("\n")}`);
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
