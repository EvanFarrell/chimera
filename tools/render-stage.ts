import { pitchedFraction } from "./stage-pitch.ts";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { WasmVoice, initEngine } from "../tests/harness.ts";
import type { Plan } from "../src/wasm/types.ts";

interface StageLine {
  start: number;
  end: number;
  text: string;
  section: string;
}

interface StageSong {
  id?: string;
  title: string;
  bpm: number;
  duration: number;
  lines: StageLine[];
  voices: Plan[];
}

const sampleRate = 48_000;
const outputDirectory = fileURLToPath(new URL("../public/stage/", import.meta.url));

function isSong(value: unknown): value is StageSong {
  if (!value || typeof value !== "object") return false;
  const song = value as Partial<StageSong>;
  return typeof song.title === "string" && typeof song.bpm === "number" && typeof song.duration === "number" && Array.isArray(song.lines) && Array.isArray(song.voices);
}

function isSongMaker(value: unknown): value is () => StageSong {
  return typeof value === "function";
}

function pcm16(sample: number): number {
  return Math.round(Math.max(-1, Math.min(1, sample)) * 32767);
}

function wav(samples: Float32Array): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const write = (at: number, text: string) => [...text].forEach((char, index) => view.setUint8(at + index, char.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, bytes.length - 8, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let index = 0; index < samples.length; index++) view.setInt16(44 + index * 2, pcm16(samples[index]), true);
  return bytes;
}

function renderPlan(plan: Plan, voiceIndex: number, frames: number): Float32Array {
  const voice = new WasmVoice(sampleRate);
  const personalities = [
    { f0: 150, pressure: 7.8, breathiness: 0.1, tension: 0.45, vibratoDepth: 8, vibratoRate: 5.2, brightness: 0.67 },
    { f0: 248, pressure: 6.8, breathiness: 0.15, tension: 0.5, vibratoDepth: 12, vibratoRate: 5.8, brightness: 0.78 },
    { f0: 110, pressure: 7.4, breathiness: 0.06, tension: 0.36, vibratoDepth: 4, vibratoRate: 4.8, brightness: 0.48 },
  ];
  if (voiceIndex === 1) voice.setBody(1, 0);
  voice.setSource(personalities[voiceIndex] ?? personalities[0]);
  const gestures = [...plan.gestures].sort((a, b) => a.t0 - b.t0);
  let next = 0;
  let first = true;
  const lead = 0.005;
  const scheduleAhead = () => {
    const clock = voice.clock;
    const horizon = clock + 3;
    const ready: Plan["gestures"] = [];
    while (next < gestures.length && gestures[next].t0 <= horizon) {
      const gesture = gestures[next++];
      ready.push({ ...gesture, t0: gesture.t0 - clock - lead, t1: gesture.t1 - clock - lead });
    }
    for (let start = 0; start < ready.length; start += 3900) {
      voice.schedule(ready.slice(start, start + 3900), lead, first);
      first = false;
    }
  };
  const rendered = new Float32Array(frames);
  for (let offset = 0; offset < frames; ) {
    scheduleAhead();
    const count = Math.min(2048, frames - offset);
    rendered.set(voice.render(count), offset);
    offset += count;
  }
  return rendered;
}

function energyLevels(voice: Float32Array, duration: number): number[] {
  const count = Math.ceil(duration * 30);
  const audibleFrames = Math.min(voice.length, Math.ceil(duration * sampleRate));
  const levels: number[] = [];
  let highest = 0;
  for (let bucket = 0; bucket < count; bucket++) {
    const start = Math.floor((bucket * audibleFrames) / count);
    const end = Math.floor(((bucket + 1) * audibleFrames) / count);
    let sum = 0;
    for (let index = start; index < end; index++) sum += voice[index] * voice[index];
    const level = Math.sqrt(sum / Math.max(1, end - start));
    highest = Math.max(highest, level);
    levels.push(level);
  }
  return levels.map((level) => Math.min(1, Math.sqrt(level / Math.max(0.00001, highest))));
}

function absolutePeak(samples: Float32Array): number {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  return peak;
}

async function render(id: string, song: StageSong): Promise<void> {
  if (song.voices.length !== 3) throw new Error(`${id} must provide three voices`);
  if (!song.lines.length || song.duration <= 0 || song.bpm <= 0) throw new Error(`${id} needs timing and lyrics`);
  const frames = Math.ceil((song.duration + 0.7) * sampleRate);
  const voices = song.voices.map((plan, index) => renderPlan(plan, index, frames));
  if (pitchedFraction(voices[0].subarray(0, sampleRate * 6), sampleRate) < 0.35) throw new Error(id + " needs a pitched opening vocal");
  const levels = voices.map((voice) => energyLevels(voice, song.duration));
  if (levels.some((voice) => Math.max(...voice) < 0.3)) throw new Error(`${id} produced a silent voice`);
  const stereo = new Float32Array(frames * 2);
  const pans = [0, -0.36, 0.3];
  const delay = new Float32Array(Math.floor(sampleRate * 0.19));
  let delayAt = 0;
  let line = 0;
  for (let frame = 0; frame < frames; frame++) {
    while (line + 1 < song.lines.length && frame >= song.lines[line + 1].start * sampleRate) line++;
    const verse = id === "rocky" && song.lines[line].section.startsWith("Verse");
    let left = 0;
    let right = 0;
    for (let index = 0; index < voices.length; index++) {
      const dry = voices[index][frame] * 0.67 * (verse && index > 0 ? 0.63 : 1);
      const pan = pans[index];
      left += dry * (1 - pan) * 0.5;
      right += dry * (1 + pan) * 0.5;
    }
    const reflected = delay[delayAt] * (id === "rocky" ? 0.055 : 0.23);
    delay[delayAt] = (left + right) * 0.5 + reflected;
    delayAt = (delayAt + 1) % delay.length;
    stereo[frame * 2] = Math.tanh(left + reflected);
    stereo[frame * 2 + 1] = Math.tanh(right + reflected);
  }
  const peak = absolutePeak(stereo);
  if (peak < 0.02) throw new Error(`${id} mix is silent`);
  const scale = 0.91 / peak;
  for (let index = 0; index < stereo.length; index++) stereo[index] *= scale;
  await mkdir(outputDirectory, { recursive: true });
  const wavPath = `${outputDirectory}${id}.wav`;
  const m4aPath = `${outputDirectory}${id}.m4a`;
  await writeFile(wavPath, wav(stereo));
  const converted = Bun.spawn(["afconvert", "-f", "m4af", "-d", "aac", wavPath, m4aPath]);
  if ((await converted.exited) !== 0) throw new Error(`afconvert failed for ${id}`);
  await unlink(wavPath);
  await writeFile(`${outputDirectory}${id}.json`, JSON.stringify({ title: song.title, bpm: song.bpm, duration: song.duration, lines: song.lines, levels }));
  console.log(`${id} ${song.duration.toFixed(1)}s, ${Math.round(peak * 100)}% pre-normalization peak`);
}

await initEngine();
const songs = await import("../src/song/rocky.ts");
const selected = process.argv.slice(2);
const available = Object.entries(songs).filter(([name, value]) => name === name.toUpperCase() && (isSongMaker(value) || isSong(value)));
for (const [name, source] of available) {
  const song: StageSong = isSongMaker(source) ? source() : source as StageSong;
  const id = song.id ?? name.toLowerCase().replace(/_road$/u, "").replace(/_/gu, "-");
  if (!selected.length || selected.includes(id)) await render(id, song);
}
if (!available.length) throw new Error("No stage songs exported from src/song/rocky.ts");
