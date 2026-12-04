import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyPostCollectionMigrations } from "./update.ts";

describe("applyPostCollectionMigrations", () => {
  let root: string | undefined;

  afterEach(async () => {
    if (root) await rm(root, { recursive: true, force: true });
    root = undefined;
  });

  it("does not run geospatial migrations for other collections", async () => {
    const migrate = vi.fn(async () => true);

    await applyPostCollectionMigrations("spaces", [], migrate);

    expect(migrate).not.toHaveBeenCalled();
  });

  it("updates existing geospatial dataset size after a migration", async () => {
    root = await mkdtemp(path.join(tmpdir(), "building-migration-"));
    const relative = "geospatial/ubcv/locations/geojson/ubcv_buildings.geojson";
    const target = path.join(root, relative);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, "canonical map data");
    const datasets = [{ path: relative, bytes: 1 }];
    const migrate = vi.fn(async () => true);

    await applyPostCollectionMigrations("geospatial", datasets, migrate, root);

    expect(migrate).toHaveBeenCalledOnce();
    expect(datasets[0]?.bytes).toBe(Buffer.byteLength("canonical map data"));
  });

  it("does not stat or change metadata when migration is already current", async () => {
    const datasets = [{ path: "geospatial/ubcv/locations/geojson/ubcv_buildings.geojson", bytes: 42 }];
    const migrate = vi.fn(async () => false);

    await applyPostCollectionMigrations("geospatial", datasets, migrate, "/missing-root");

    expect(migrate).toHaveBeenCalledOnce();
    expect(datasets[0]?.bytes).toBe(42);
  });
});
