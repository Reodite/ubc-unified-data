import { describe, expect, it } from "vitest";
import { BudgetMeter, DEFAULT_SOURCE_BUDGET, sourceBudgetFromEnv } from "./budget.ts";

describe("source budget", () => {
  it("keeps fetching past twenty thousand pages while time remains", () => {
    let now = 0;
    const meter = new BudgetMeter(DEFAULT_SOURCE_BUDGET, () => now);
    for (let page = 0; page < 25_000; page++) meter.count();
    now = 60_000;
    expect(meter.exhausted).toBe(false);
    expect(meter.report().pages).toBe(25_000);
  });

  it("stops when the time limit is spent", () => {
    let now = 0;
    const meter = new BudgetMeter(sourceBudgetFromEnv({ SCRAPE_SOURCE_BUDGET_SECONDS: "60" }), () => now);
    expect(meter.exhausted).toBe(false);
    now = 61_000;
    expect(meter.exhausted).toBe(true);
  });

  it("still honours an explicit page ceiling", () => {
    const meter = new BudgetMeter({ pages: 2, milliseconds: 60_000 }, () => 0);
    meter.count();
    expect(meter.exhausted).toBe(false);
    meter.count();
    expect(meter.exhausted).toBe(true);
  });
});
