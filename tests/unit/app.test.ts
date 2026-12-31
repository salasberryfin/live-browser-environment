import { describe, expect, it } from "vitest";
import { appTitle, bootStatusLabel } from "../../src/app";

describe("bootStatusLabel", () => {
  it("labels each boot state", () => {
    expect(bootStatusLabel("idle")).toBe("Idle");
    expect(bootStatusLabel("booting")).toBe("Booting\u2026");
    expect(bootStatusLabel("ready")).toBe("Ready");
    expect(bootStatusLabel("exited")).toBe("Exited");
    expect(bootStatusLabel("error")).toBe("Error");
  });
});

describe("appTitle", () => {
  it("is the project name", () => {
    expect(appTitle).toBe("live-browser-environment");
  });
});
