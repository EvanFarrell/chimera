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
    expect(voice.gestures[0].t0).toBeGreaterThan(ROCKY_ROAD.lines[0].end);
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
  const onset = segments.findIndex((segment) => segment.ipa === "l" && segment.t0 >= ROCKY_ROAD.lines[1].start - 0.1);
  const word = segments.slice(onset, onset + 4);
  expect(word.map((segment) => segment.ipa).join("")).toBe("lɛft");
  expect(word[1].t1 - word[1].t0).toBeGreaterThan(0.14);
  expect(word[0].t0 - segments[onset - 1].t1).toBeGreaterThan(0.1);
});

test("all sung Dublin occurrences have three vowels, including verse three and both harmony parts", () => {
  const lines = ROCKY_ROAD.lines.filter((line) => /\bDublin\b/.test(line.text));
  expect(lines).toHaveLength(11);
  for (const line of lines) {
    const ensemble = line.text.endsWith("Dublin.");
    for (const part of ROCKY_ROAD.voices.slice(0, ensemble ? 3 : 1)) {
      const sounds = part.segments.filter((segment) => segment.t0 >= line.start - 0.1 && segment.t0 < line.end - 0.1);
      const start = sounds.findIndex(
        (sound, i) => sound.ipa === "d" && sounds[i + 1]?.ipa === "ʌ" && sounds[i + 2]?.ipa === "b",
      );
      expect(start).toBeGreaterThanOrEqual(0);
      const word = sounds.slice(start, start + 7);
      expect(word.map((sound) => sound.ipa).join("")).toBe("dʌbəlɪn");
      expect(word[3].t1 - word[3].t0).toBeGreaterThan(0.1);
      if (line.text.endsWith("Dublin.")) {
        const eighth = 60 / ROCKY_ROAD.bpm / 3;
        expect(word[3].t0 - word[1].t0).toBeCloseTo(eighth, 5);
        expect(word[5].t0 - word[3].t0).toBeCloseTo(eighth, 5);
      }
    }
  }
});

test("the five rhymes with Dublin keep a short vowel before the final l", async () => {
  const { rockySyllables } = await import("../src/song/rocky-pronunciation.ts");
  for (const verse of [0, 1, 2, 3, 4]) {
    expect(rockySyllables(verse * 11 + 5).at(-2)?.nucleus.ipa).toBe("ə");
  }
});

test("Tuam is one sustained toom at the original tempo", async () => {
  const { rockySyllables } = await import("../src/song/rocky-pronunciation.ts");
  expect(ROCKY_ROAD.bpm).toBe(106);
  expect(ROCKY_ROAD.lines[1].text).toContain("Tuam");
  expect(rockySyllables(1)[4]).toMatchObject({ text: "tum", wordEnd: true });
  const line = ROCKY_ROAD.lines[1];
  const sounds = ROCKY_ROAD.voices[0].segments.filter((s) => s.t0 >= line.start && s.t0 < line.end);
  expect(sounds.map((s) => s.ipa).join("")).toContain("əvtums");
  const vowel = sounds.find((s) => s.ipa === "u")!;
  expect(vowel.t1 - vowel.t0).toBeGreaterThan(0.14);
});

test("each verse opens solo, trades answers and reaches three voices before the chorus", async () => {
  const data = await Bun.file(new URL("../public/stage/rocky.json", import.meta.url)).json();
  for (let verse = 0; verse < 5; verse++) {
    const singing = (slot: number, voice: number, from = 0, to = 1) => {
      const line = ROCKY_ROAD.lines[11 * verse + slot];
      const frame = (fraction: number) => Math.round((line.start + (line.end - line.start) * fraction) * 30);
      return Math.max(...data.levels[voice].slice(frame(from), frame(to))) > 0.1;
    };
    for (const voice of [1, 2]) {
      expect(singing(0, voice, 0.15, 0.85)).toBe(false);
      const response = voice === 2 ? 1 : 3;
      expect(singing(response, voice, 0.1, 0.32)).toBe(false);
      expect(singing(response, voice, 0.6, 0.95)).toBe(true);
      expect(singing(7, voice, 0.1, 0.4)).toBe(true);
      expect(singing(7, voice, 0.6, 0.95)).toBe(true);
    }
  }
});
