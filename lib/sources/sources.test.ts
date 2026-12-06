import { describe, expect, it } from "vitest";
import { activeSource, DEFAULT_SOURCE, SOURCES } from "./index";

describe("wearable sources", () => {
  it("defaults to Sensor Bio", () => {
    expect(activeSource({}).id).toBe("sensorbio");
    expect(activeSource({ VITALS_WEARABLE: "  " })).toBe(DEFAULT_SOURCE);
  });

  it("falls back to the default for a source that is not installed", () => {
    expect(activeSource({ VITALS_WEARABLE: "not-a-device" })).toBe(DEFAULT_SOURCE);
  });

  it("gives no reader until the source is configured", () => {
    expect(SOURCES.sensorbio.connect({})).toBeNull();
    expect(SOURCES.sensorbio.connect({ VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "k" })).toBeNull();
    expect(SOURCES.sensorbio.connect({ VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "k" }, "u")).not.toBeNull();
  });

  it("every source has an id and a label for the screens", () => {
    for (const [id, source] of Object.entries(SOURCES)) {
      expect(source.id).toBe(id);
      expect(source.label.length).toBeGreaterThan(0);
    }
  });
});
