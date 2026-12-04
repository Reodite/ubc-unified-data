import { describe, expect, it } from "vitest";
import { attachRooms } from "./learning-spaces.ts";

describe("attachRooms", () => {
  it("groups renamed building codes by the source building slug", () => {
    const buildings = [{ "Building Code": "MIHB" }];
    const rooms = [
      {
        "Building Code": "MIHB",
        "Building Slug": "macisaac-health-building-mihb",
        Name: "MIHB 1003",
        "Room Number": "1003",
        Capacity: 144,
        formal: true,
      },
      {
        "Building Code": "GWHB",
        "Building Slug": "macisaac-health-building-mihb",
        Name: "GWHB - 1st Floor Lounge",
        "Room Number": "1st Floor Lounge",
        Capacity: 46,
        formal: false,
      },
    ];

    const [building] = attachRooms(buildings, rooms);

    expect(building?.rooms_collected).toBe(2);
    expect(building?.formal_collected).toBe(1);
    expect(building?.informal_collected).toBe(1);
    expect(building?.rooms.map((room: { name: string }) => room.name)).toContain("GWHB - 1st Floor Lounge");
    expect(rooms.map((room) => room["Building Code"])).toEqual(["MIHB", "GWHB"]);
  });

  it("falls back to building codes when source slugs are absent", () => {
    const buildings = [{ "Building Code": "ALRD" }];
    const rooms = [{ "Building Code": "ALRD", Name: "ALRD 105", "Room Number": "105", Capacity: 94 }];

    const [building] = attachRooms(buildings, rooms);

    expect(building?.rooms_collected).toBe(1);
    expect(building?.rooms[0]?.name).toBe("ALRD 105");
  });
});
