/** Limits that keep one very large source from holding the whole crawl open. */
export interface SourceBudget {
  pages: number;
  milliseconds: number;
}

/**
 * A mega-site such as a dictionary or museum catalogue can declare more pages than a run can
 * reasonably fetch. The cap is a safety valve, not a scope decision: pages that were not fetched
 * stay in the inventory as deferred, and a later run continues from them.
 */
export const DEFAULT_SOURCE_BUDGET: SourceBudget = { pages: 20_000, milliseconds: 45 * 60_000 };

/**
 * Reads an operational override for the per-source time limit, so a long run can settle every
 * source within a bounded window. Invalid or missing values keep the default.
 */
export function sourceBudgetFromEnv(env: NodeJS.ProcessEnv = process.env): SourceBudget {
  const seconds = Number(env.PROSE_SOURCE_BUDGET_SECONDS);
  if (!Number.isFinite(seconds) || seconds <= 0) return DEFAULT_SOURCE_BUDGET;
  return { ...DEFAULT_SOURCE_BUDGET, milliseconds: Math.round(seconds * 1000) };
}

/** Tracks pages and elapsed time for one source against its budget. */
export class BudgetMeter {
  private pages = 0;
  private readonly startedAt: number;

  constructor(
    private readonly budget: SourceBudget = DEFAULT_SOURCE_BUDGET,
    private readonly now: () => number = () => Date.now(),
  ) {
    this.startedAt = this.now();
  }

  /** Count one fetched page. */
  count(): void {
    this.pages++;
  }

  /** True when the source reached its page or time limit and the remaining queue stays deferred. */
  get exhausted(): boolean {
    return this.pages >= this.budget.pages || this.now() - this.startedAt >= this.budget.milliseconds;
  }

  /** Limits and usage for the coverage record. */
  report(): { pages: number; seconds: number; limit_pages: number; limit_seconds: number } {
    return {
      pages: this.pages,
      seconds: Math.round((this.now() - this.startedAt) / 1000),
      limit_pages: this.budget.pages,
      limit_seconds: Math.round(this.budget.milliseconds / 1000),
    };
  }
}
