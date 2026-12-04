import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BUILDING_NAME_MIGRATIONS } from "../collectors/geospatial.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SOURCE = path.join(ROOT, "data/geospatial/ubcv/locations/geojson/ubcv_buildings.geojson");
const SOURCE_MANIFEST = path.join(ROOT, "data/geospatial/_source.json");

interface FeatureCollection {
  type: "FeatureCollection";
  features: Array<{ geometry?: unknown; properties?: Record<string, unknown>; [key: string]: unknown }>;
}

export function applyBuildingNameMigrations(source: FeatureCollection): {
  collection: FeatureCollection;
  changed: boolean;
} {
  let changed = false;
  for (const feature of source.features) {
    const uid = String(feature.properties?.["BLDG_UID"] ?? "");
    const migration = BUILDING_NAME_MIGRATIONS[uid];
    if (!migration) continue;

    const properties = feature.properties;
    if (!properties) throw new Error(`Building feature ${uid} has no properties`);
    for (const [field, value] of Object.entries({
      NAME: migration.name,
      BLDG_CODE: migration.code,
      SHORTNAME: migration.shortName,
      LABEL_NAME: migration.name,
    })) {
      if (properties[field] !== value) {
        properties[field] = value;
        changed = true;
      }
    }
  }

  const presentUids = new Set(source.features.map((feature) => String(feature.properties?.["BLDG_UID"] ?? "")));
  const missing = Object.keys(BUILDING_NAME_MIGRATIONS).filter((uid) => !presentUids.has(uid));
  if (missing.length) throw new Error(`Migration UIDs are absent from geospatial source: ${missing.join(", ")}`);

  return { collection: source, changed };
}

export async function applyBuildingNameMigrationsToFiles(): Promise<boolean> {
  const sourceText = await readFile(SOURCE, "utf8");
  const sourceManifest = JSON.parse(await readFile(SOURCE_MANIFEST, "utf8")) as Record<string, any>;
  const source = JSON.parse(sourceText) as FeatureCollection;
  const { collection, changed } = applyBuildingNameMigrations(source);
  sourceManifest.building_name_migrations = {
    source_commit: sourceManifest.repositories?.find((repository: Record<string, unknown>) =>
      String(repository["repository"]).endsWith("/ubc-geospatial-opendata"),
    )?.commit,
    values: BUILDING_NAME_MIGRATIONS,
  };

  const sourceTemporary = `${SOURCE}.migration-tmp`;
  const manifestTemporary = `${SOURCE_MANIFEST}.migration-tmp`;
  if (changed) await writeFile(sourceTemporary, JSON.stringify(collection), "utf8");
  await writeFile(manifestTemporary, `${JSON.stringify(sourceManifest, null, 2)}\n`, "utf8");
  if (changed) await rename(sourceTemporary, SOURCE);
  await rename(manifestTemporary, SOURCE_MANIFEST);
  return changed;
}

if (import.meta.main) {
  applyBuildingNameMigrationsToFiles()
    .then((changed) => console.log(`${changed ? "Updated" : "Already current"} building map names`))
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
