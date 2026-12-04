import { describe, expect, it } from "vitest";
import { applyBuildingNameMigrations } from "./derive-building-migrations.ts";

describe("applyBuildingNameMigrations", () => {
  it("updates existing features in place and preserves geometry and other properties", () => {
    const source = {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [-123.246505, 49.266745] },
          properties: {
            BLDG_UID: "VBL10442",
            NAME: "Gateway Health Building",
            BLDG_CODE: "GWHB",
            SHORTNAME: "Gateway Health",
            LABEL_NAME: "Gateway Health Building",
            LABEL_CLASS: "L2",
          },
        },
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [-123, 49] },
          properties: { BLDG_UID: "VBL10210", NAME: "Binning Tower", BLDG_CODE: "BINH" },
        },
      ],
    };
    const unrelated = structuredClone(source.features[1]);

    const result = applyBuildingNameMigrations(source);

    expect(result.changed).toBe(true);
    expect(result.collection).toBe(source);
    expect(source.features[0]?.geometry).toEqual({ type: "Point", coordinates: [-123.246505, 49.266745] });
    expect(source.features[0]?.properties).toMatchObject({
      BLDG_UID: "VBL10442",
      NAME: "MacIsaac Health Building",
      BLDG_CODE: "MIHB",
      SHORTNAME: "MacIsaac Health",
      LABEL_NAME: "MacIsaac Health Building",
      LABEL_CLASS: "L2",
    });
    expect(source.features[1]).toEqual(unrelated);

    const repeated = applyBuildingNameMigrations(source);
    expect(repeated.changed).toBe(false);
  });

  it("requires every migration UID to exist in the mirrored source", () => {
    expect(() => applyBuildingNameMigrations({ type: "FeatureCollection", features: [] })).toThrow(
      "Migration UIDs are absent from geospatial source: VBL10442",
    );
  });
});
