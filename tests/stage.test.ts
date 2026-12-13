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

test("the opening line retains its article, diphthong and both syllables of started", async () => {
  const { rockySyllables } = await import("../src/song/rocky-pronunciation.ts");
  expect(rockySyllables(0).map((s) => s.text)).toEqual([
    "ɪn",
    "ðə",
    "mɛ",
    "ɹi",
    "mʌnθ",
    "əv",
    "dʒun",
    "fɹʌm",
    "hoʊm",
    "aɪ",
    "stɑɹ",
    "tɪd",
  ]);
  const opening = ROCKY_ROAD.voices[0].segments.filter((s) => s.t0 < ROCKY_ROAD.lines[0].end - 0.01);
  expect(opening.map((s) => s.ipa).join("")).toContain("ɪnðəmɛɹimʌnθ");
  for (const [line, caption] of ROCKY_ROAD.lines.entries()) {
    const words = caption.text
      .replaceAll("broken-hearted", "broken hearted")
      .replaceAll("Faugh-a-ballagh", "Faugh a ballagh")
      .split(" ");
    expect(rockySyllables(line).filter((s) => s.wordEnd)).toHaveLength(words.length);
  }
});

test("the consonants in left do not squeeze out its vowel", () => {
  const segments = ROCKY_ROAD.voices[0].segments;
  const onset = segments.findIndex(segment => segment.ipa === "l" && segment.t0 >= ROCKY_ROAD.lines[1].start - 0.1);
  const word = segments.slice(onset, onset + 4);
  expect(word.map(segment => segment.ipa).join("")).toBe("lɛft");
  expect(word[1].t1 - word[1].t0).toBeGreaterThan(0.14);
  expect(word[0].t0 - segments[onset - 1].t1).toBeGreaterThan(0.1);
});
