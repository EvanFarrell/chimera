import { rockySyllables } from "./rocky-pronunciation.ts";
import { lyricsToSyllables, planSong } from "../wasm/engine.ts";
import type { BodyMix, Plan, SungNote } from "../wasm/types.ts";
import { fitLine } from "./fit.ts";

export interface ShowLine {
  start: number;
  end: number;
  text: string;
  section: string;
}

export interface VocalShow {
  title: string;
  bpm: number;
  duration: number;
  lines: ShowLine[];
  voices: [Plan, Plan, Plan];
}

type Pitch = [number, number];

const ROCKY_BPM = 106;
const ROCKY_LINES = [
  ["Verse 1", "In the merry month of June, from home I started."],
  ["Verse 1", "Left the girls of Tuam, so sad and broken-hearted."],
  ["Verse 1", "Saluted father dear, kissed my darling mother."],
  ["Verse 1", "Drank a pint of beer, my grief and tears to smother."],
  ["Verse 1", "Then off to reap the corn, leave where I was born."],
  ["Verse 1", "Cut a stout blackthorn to banish ghosts and goblins."],
  ["Verse 1", "With a pair of brand new brogues, I rattled o'er the bogs."],
  ["Verse 1", "Frightened all the dogs on the rocky road to Dublin."],
  ["Chorus 1", "One, two, three, four, five, hunt the hare and turn her."],
  ["Chorus 1", "Down the rocky road and all the way to Dublin."],
  ["Chorus 1", "Whack fol lol le rah!"],
  ["Verse 2", "In Mullingar that night I rested limbs so weary."],
  ["Verse 2", "Started by daylight, with spirits light and airy."],
  ["Verse 2", "Took a drop of the pure to keep my spirits from sinking."],
  ["Verse 2", "That's an Irishman's cure whenever he's for thinking."],
  ["Verse 2", "To see the lassies smile, laughing all the while."],
  ["Verse 2", "At my comical style, set my heart a-bubbling."],
  ["Verse 2", "They asked if I was hired, the wages I required."],
  ["Verse 2", "Till I was almost tired of the rocky road to Dublin."],
  ["Chorus 2", "One, two, three, four, five, hunt the hare and turn her."],
  ["Chorus 2", "Down the rocky road and all the way to Dublin."],
  ["Chorus 2", "Whack fol lol le rah!"],
  ["Verse 3", "In Dublin next arrived, I thought it was a pity."],
  ["Verse 3", "To be so soon deprived a view of that fine city."],
  ["Verse 3", "Then I took a stroll all among the quality."],
  ["Verse 3", "My bundle then was stole in a neat locality."],
  ["Verse 3", "Something crossed my mind, then I looked behind."],
  ["Verse 3", "No bundle could I find upon my stick a-wobbling."],
  ["Verse 3", "Inquiring for the rogue, they said my Connaught brogue."],
  ["Verse 3", "Wasn't much in vogue on the rocky road to Dublin."],
  ["Chorus 3", "One, two, three, four, five, hunt the hare and turn her."],
  ["Chorus 3", "Down the rocky road and all the way to Dublin."],
  ["Chorus 3", "Whack fol lol le rah!"],
  ["Verse 4", "I soon got out of that, my spirits never failing."],
  ["Verse 4", "Landed on the quay, just as the ship was sailing."],
  ["Verse 4", "The captain at me roared, said no room had he."],
  ["Verse 4", "But when I leaped aboard, they a cabin found for Paddy."],
  ["Verse 4", "Down among the pigs I played such rummy rigs."],
  ["Verse 4", "Danced some hearty jigs with water round me bubbling."],
  ["Verse 4", "When off Holyhead I wished myself was dead."],
  ["Verse 4", "Or safely put in bed on the rocky road to Dublin."],
  ["Chorus 4", "One, two, three, four, five, hunt the hare and turn her."],
  ["Chorus 4", "Down the rocky road and all the way to Dublin."],
  ["Chorus 4", "Whack fol lol le rah!"],
  ["Verse 5", "The boys of Liverpool, when on the dock I landed."],
  ["Verse 5", "Called myself a fool, I could no longer stand it."],
  ["Verse 5", "My blood began to boil, my temper I was losing."],
  ["Verse 5", "And poor old Erin's Isle they all began abusing."],
  ["Verse 5", "Hurrah my boys, says I, my shillelagh I let fly."],
  ["Verse 5", "Some Galway boys were by, they saw I was a-hobbling."],
  ["Verse 5", "With a loud hurrah they joined me in the fray."],
  ["Verse 5", "Faugh-a-ballagh, clear the way for the rocky road to Dublin."],
  ["Chorus 5", "One, two, three, four, five, hunt the hare and turn her."],
  ["Chorus 5", "Down the rocky road and all the way to Dublin."],
  ["Chorus 5", "Whack fol lol le rah!"],
] as const;

const eighth = 1 / 3;
const bar = (...notes: Pitch[]): Pitch[] => notes;
const A_PART: readonly (readonly Pitch[])[] = [
  bar([76, eighth], [77, eighth], [76, eighth], [74, 2 * eighth], [71, eighth], [69, 1]),
  bar([64, 2 * eighth], [69, eighth], [69, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
  bar([76, eighth], [77, eighth], [76, eighth], [74, 2 * eighth], [71, eighth], [69, 2 * eighth], [72, eighth]),
  bar([71, 2 * eighth], [67, eighth], [67, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
  bar([76, eighth], [77, eighth], [76, eighth], [74, 2 * eighth], [71, eighth], [69, 1]),
  bar([64, 2 * eighth], [69, eighth], [69, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
  bar([76, eighth], [78, eighth], [79, eighth], [78, eighth], [79, eighth], [81, eighth], [79, 2 * eighth], [76, eighth]),
  bar([74, 2 * eighth], [71, eighth], [67, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
];
const B_PART: readonly (readonly Pitch[])[] = [
  bar([76, 2 * eighth], [81, eighth], [81, 2 * eighth], [78, eighth], [79, 2 * eighth], [83, eighth]),
  bar([76, 2 * eighth], [81, eighth], [81, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
  bar([76, 2 * eighth], [81, eighth], [81, 2 * eighth], [78, eighth], [79, 2 * eighth], [76, eighth]),
  bar([74, 2 * eighth], [71, eighth], [67, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
  bar([76, 2 * eighth], [81, eighth], [81, 2 * eighth], [78, eighth], [79, 2 * eighth], [83, eighth]),
  bar([76, 2 * eighth], [81, eighth], [81, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
  bar([76, eighth], [78, eighth], [79, eighth], [78, eighth], [79, eighth], [81, eighth], [79, 2 * eighth], [76, eighth]),
  bar([74, 2 * eighth], [71, eighth], [67, 2 * eighth], [69, eighth], [71, eighth], [72, eighth], [74, eighth]),
];
const CHORUS_PART: readonly (readonly Pitch[])[] = [
  bar([76, 2 * eighth], [76, eighth], [74, 2 * eighth], [71, eighth], [69, 1]),
  bar([64, 2 * eighth], [69, eighth], [69, 2 * eighth], [69, eighth], [71, 2 * eighth], [74, eighth]),
  bar([76, 2 * eighth], [76, eighth], [74, 2 * eighth], [71, eighth], [69, 2 * eighth], [72, eighth]),
  bar([71, 2 * eighth], [67, eighth], [67, 2 * eighth], [69, eighth], [71, 2 * eighth], [74, eighth]),
  bar([76, 2 * eighth], [76, eighth], [74, 2 * eighth], [71, eighth], [69, 1]),
  bar([69, 3]),
];

const DUBLIN_BPM = 88;
const DUBLIN_LINES = [
  ["Verse", "Morning finds the river bright below the bridge."],
  ["Verse", "Copper roofs and chiming doors wake one by one."],
  ["Refrain", "Dublin dawn, carry us home in the golden air."],
  ["Refrain", "Dublin dawn, sing it together, everywhere."],
] as const;
const DAWN_A: readonly Pitch[] = [
  [69, 1], [72, 1], [74, 1], [76, 1], [74, 1], [72, 1], [69, 1], [67, 1], [69, 1],
];
const DAWN_B: readonly Pitch[] = [
  [72, 1], [74, 1], [76, 1], [77, 1], [76, 1], [74, 1], [72, 1], [71, 1], [72, 1],
];

const female: BodyMix = { female: 1, child: 0 };
const male: BodyMix = { female: 0, child: 0 };
const lead: BodyMix = { female: 0, child: 0 };

function fitted(text: string, phrase: readonly Pitch[]): SungNote[] {
  return fitLine(lyricsToSyllables(text), phrase).notes;
}

function vocalise(text: string, pitch: number, beats: number): SungNote[] {
  return fitLine(lyricsToSyllables(text), [[pitch, beats]]).notes;
}

function transpose(notes: readonly Pitch[], amount: number): Pitch[] {
  return notes.map(([midi, beats]) => [midi + amount, beats]);
}

function leadRange(notes: readonly Pitch[]): Pitch[] {
  return transpose(notes, -12);
}

function details(lines: readonly (readonly [string, string])[], bpm: number, beats: readonly number[]): { lines: ShowLine[]; duration: number } {
  let at = 0;
  const seconds = 60 / bpm;
  const shown = lines.map(([section, text], i) => {
    const start = at;
    at += beats[i] * seconds;
    return { section, text, start, end: at };
  });
  return { lines: shown, duration: at + 0.25 };
}

type Chord = "am" | "g" | "em" | "bm";

const A_CHORDS: readonly (readonly Chord[])[] = [
  ["am", "g", "am"], ["am", "am", "g"], ["am", "g", "am"], ["g", "g", "g"],
  ["am", "g", "am"], ["am", "am", "g"], ["em", "bm", "em"], ["g", "g", "g"],
];
const B_CHORDS: readonly (readonly Chord[])[] = [
  ["am", "am", "g"], ["am", "am", "g"], ["am", "am", "g"], ["g", "g", "g"],
  ["am", "am", "g"], ["am", "am", "g"], ["em", "bm", "em"], ["g", "g", "g"],
];
const C_CHORDS: readonly (readonly Chord[])[] = [
  ["am", "g", "am"], ["am", "am", "g"], ["am", "g", "am"], ["g", "g", "g"], ["am", "g", "am"], ["am", "am", "am"],
];

function isChordTone(midi: number, chord: Chord): boolean {
  const pc = ((midi % 12) + 12) % 12;
  if (chord === "am") return pc === 9 || pc === 0 || pc === 4;
  if (chord === "g") return pc === 7 || pc === 11 || pc === 2;
  if (chord === "em") return pc === 4 || pc === 7 || pc === 11;
  return pc === 11 || pc === 2 || pc === 6;
}

function harmony(notes: readonly SungNote[], chords: readonly Chord[], above: boolean): SungNote[] {
  let at = 0;
  return notes.map((note) => {
    const chord = chords[Math.min(chords.length - 1, Math.floor(at + 1e-6))];
    const start = above ? 3 : 5;
    const end = above ? 12 : 19;
    let midi = note.midi;
    for (let delta = start; delta <= end; delta++) {
      const candidate = above ? note.midi + delta : note.midi - delta;
      if (isChordTone(candidate, chord)) {
        midi = candidate;
        break;
      }
    }
    at += note.beats;
    return { ...note, midi };
  });
}

function shifted(plan: Plan, offset: number): Plan {
  return {
    end: plan.end + offset,
    gestures: plan.gestures.map((gesture) => ({ ...gesture, t0: gesture.t0 + offset, t1: gesture.t1 + offset })),
    segments: plan.segments.map((segment) => ({ ...segment, t0: segment.t0 + offset, t1: segment.t1 + offset })),
  };
}

function harmonyPlan(above: boolean, detail: { duration: number; lines: ShowLine[] }): Plan {
  const plans: Plan[] = [];
  const entrances = above
    ? ["rest", "rest", "rest", "answer", "rest", "full", "answer", "full"]
    : ["rest", "answer", "rest", "rest", "full", "answer", "full", "full"];
  detail.lines.forEach(({ start }, line) => {
    const entrance = entrances[line % 11] ?? "full";
    if (entrance === "rest") return;
    const notes = harmony(rockyNotes(line), rockyChords(line), above);
    let first = 0;
    if (entrance === "answer") {
      const words = notes.flatMap((note, i) =>
        i === 0 || (notes[i - 1].syl.wordEnd && !note.syl.melisma) ? [i] : []
      );
      first = words.at(-3) ?? 0;
    }
    const pickup = notes.slice(0, first).reduce((sum, note) => sum + note.beats, 0);
    const plan = planSong(notes.slice(first), { body: above ? female : male, bpm: ROCKY_BPM, t0: 0, vibrato: above ? 16 : 10 });
    plans.push(shifted(plan, start + pickup * 60 / ROCKY_BPM));
  });
  return { gestures: plans.flatMap((plan) => plan.gestures), segments: plans.flatMap((plan) => plan.segments), end: detail.duration };
}

function rockyPhrase(line: number): readonly Pitch[] {
  const slot = line % 11;
  if (slot < 4) return leadRange([...A_PART[slot * 2], ...A_PART[slot * 2 + 1]]);
  if (slot < 8) return leadRange([...B_PART[(slot - 4) * 2], ...B_PART[(slot - 4) * 2 + 1]]);
  if (slot === 8) return leadRange([...CHORUS_PART[0], ...CHORUS_PART[1]]);
  if (slot === 9) return leadRange([...CHORUS_PART[2], ...CHORUS_PART[3]]);
  return leadRange([...CHORUS_PART[4], ...CHORUS_PART[5]]);
}

function rockyChords(line: number): readonly Chord[] {
  const slot = line % 11;
  if (slot < 4) return [...A_CHORDS[slot * 2], ...A_CHORDS[slot * 2 + 1]];
  if (slot < 8) return [...B_CHORDS[(slot - 4) * 2], ...B_CHORDS[(slot - 4) * 2 + 1]];
  if (slot === 8) return [...C_CHORDS[0], ...C_CHORDS[1]];
  if (slot === 9) return [...C_CHORDS[2], ...C_CHORDS[3]];
  return [...C_CHORDS[4], ...C_CHORDS[5]];
}


const lineBeats = 6;
const breathBeats = 0.2;
const sungBeats = lineBeats - breathBeats;

function rockyNotes(line: number): SungNote[] {
  const syllables = rockySyllables(line);
  if (line === 0) {
    const pitches = [64,65,64,62,59,57,57,52,57,59,60,62];
    const lengths = [1,1,1.3,1.1,1.9,1.2,2.2,1.5,1.6,1.8,1.9,1.5];
    return syllables.map((syl,i) => ({syl: {...syl, phraseEnd:i===syllables.length-1}, midi:pitches[i],beats:lengths[i] * sungBeats / 18}));
  }
  const phrase = rockyPhrase(line);
  const slot = line % 11;
  if (slot === 5 || slot === 7 || slot === 9) {
    const leadIn = fitLine(syllables.slice(0, -3), phrase.slice(0, -3)).notes;
    leadIn[leadIn.length - 1].syl.phraseEnd = false;
    const cadenceNotes = syllables.slice(-3).map((syl, i) => ({
      syl: { ...syl, phraseEnd: i === 2 },
      midi: phrase[phrase.length - 3 + i][0],
      beats: eighth,
    }));
    return [...timeNotes(leadIn, sungBeats - 1, cadenceNotes[0]), ...cadenceNotes];
  }
  return timeNotes(fitLine(syllables, phrase).notes, sungBeats);
}

function timeNotes(notes: SungNote[], budget: number, following?: SungNote): SungNote[] {
  const originalBeats = notes.reduce((sum, note) => sum + note.beats, 0);
  const weights = notes.map(({syl}, i) => {
    const next = (notes[i + 1] ?? following)?.syl;
    const consonants = syl.coda.length + (next?.onset.length ?? 0);
    const extra = syl.text === "lɛft" || syl.text === "tum" ? 0.08 : 0;
    return 0.145 + consonants * 0.068 + extra;
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const articulation = Math.min(total * ROCKY_BPM / 60, budget * 0.92);
  return notes.map((note, i) => ({
    ...note,
    beats: articulation * weights[i] / total + (budget - articulation) * note.beats / originalBeats,
  }));
}

function leadPlan(detail: { duration: number; lines: ShowLine[] }): Plan {
  const plans = ROCKY_LINES.map((_, line) => shifted(planSong(rockyNotes(line), { body: lead, bpm: ROCKY_BPM, t0: 0, vibrato: 14 }), detail.lines[line].start));
  return { gestures: plans.flatMap((plan) => plan.gestures), segments: plans.flatMap((plan) => plan.segments), end: detail.duration };
}

export function rocky(): VocalShow {
  const detail = details(ROCKY_LINES, ROCKY_BPM, ROCKY_LINES.map(() => lineBeats));
  return {
    title: "Rocky Road to Dublin",
    bpm: ROCKY_BPM,
    ...detail,
    voices: [
      leadPlan(detail),
      harmonyPlan(true, detail),
      harmonyPlan(false, detail),
    ],
  };
}

export function dublinDawn(): VocalShow {
  const melody = [DAWN_A, DAWN_B, DAWN_A, DAWN_B];
  const leadNotes = DUBLIN_LINES.flatMap(([, text], i) => fitted(text, melody[i]));
  const highNotes = DUBLIN_LINES.flatMap(([, text], i) => i < 2 ? vocalise("ah", i ? 79 : 76, 9) : fitted(text, transpose(melody[i], 4)));
  const bassNotes = DUBLIN_LINES.flatMap(([, text], i) => i < 2 ? vocalise("oh", i ? 45 : 48, 9) : fitted(text, transpose(melody[i], -12)));
  const detail = details(DUBLIN_LINES, DUBLIN_BPM, DUBLIN_LINES.map(() => 9));
  return {
    title: "Dublin Dawn",
    bpm: DUBLIN_BPM,
    ...detail,
    voices: [
      planSong(leadNotes, { body: lead, bpm: DUBLIN_BPM, t0: 0, vibrato: 26 }),
      planSong(highNotes, { body: female, bpm: DUBLIN_BPM, t0: 0, vibrato: 20 }),
      planSong(bassNotes, { body: male, bpm: DUBLIN_BPM, t0: 0, vibrato: 14 }),
    ],
  };
}

export const ROCKY_ROAD: VocalShow = rocky();
export const DUBLIN_DAWN: VocalShow = dublinDawn();
