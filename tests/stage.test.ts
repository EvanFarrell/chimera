import { test, expect } from "bun:test";
import { initEngine } from "./harness.ts";
await initEngine();
const { ROCKY_ROAD, DUBLIN_DAWN } = await import("../src/song/rocky.ts");

for (const [id, score] of [
  ["rocky", ROCKY_ROAD],
  ["dublin-dawn", DUBLIN_DAWN],
] as const) {
  test(id + " has timed vocals through the last lyric", async () => {
    const data = await Bun.file(new URL("../public/stage/" + id + ".json", import.meta.url)).json();
    expect(data.lines).toEqual(score.lines);
    expect(data.bpm).toBe(score.bpm);
    expect(data.duration).toBe(score.duration);
    expect(data.levels.length).toBe(3);
    for (const voice of data.levels) {
      expect(voice.length).toBe(Math.ceil(score.duration * 30));
      expect(voice.every((v: number) => v >= 0 && v <= 1)).toBe(true);
    }
    for (const line of score.lines) {
      const peak = (voice: number) =>
        Math.max(...data.levels[voice].slice(Math.ceil(line.start * 30), Math.floor(line.end * 30)));
      expect(peak(0)).toBeGreaterThan(0.05);
      if (line.section.startsWith("Chorus") || line.section === "Refrain") {
        expect(peak(1)).toBeGreaterThan(0.05);
        expect(peak(2)).toBeGreaterThan(0.05);
      }
    }
  });
}
test("five lead verses with ensemble responses", () => {
  expect(new Set(ROCKY_ROAD.lines.map((l) => l.section)).size).toBe(10);
  for (const voice of ROCKY_ROAD.voices.slice(1)) {
    expect(voice.gestures[0].t0).toBeGreaterThan(20);
    expect(voice.gestures.at(-1)!.t1).toBeGreaterThan(ROCKY_ROAD.duration - 4);
  }
});
