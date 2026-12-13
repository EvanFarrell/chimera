import { tokenizeIpa } from "../wasm/engine.ts";
import type { Syllable } from "../wasm/types.ts";

const verses = [
  [
    "ɪn ðə mɛ.ɹi mʌnθ əv dʒun fɹʌm hoʊm aɪ stɑɹ.tɪd",
    "lɛft ðə ɡɝlz əv tʃu.əm soʊ sæd ænd bɹoʊ.kən hɑɹ.tɪd",
    "sə.lu.tɪd fɑ.ðɚ dɪɹ kɪst maɪ dɑɹ.lɪŋ mʌ.ðɚ",
    "dɹæŋk ə paɪnt əv bɪɹ maɪ ɡɹif ænd tɪɹz tə smʌ.ðɚ",
    "ðɛn ɔf tə ɹip ðə kɔɹn liv wɛɹ aɪ wəz bɔɹn",
    "kʌt ə staʊt blæk.θɔɹn tə bæ.nɪʃ ɡoʊsts ænd ɡɑb.ə.lɪnz",
    "wɪð ə pɛɹ əv bɹænd nu bɹoʊɡz aɪ ɹæ.təld ɔɹ ðə bɑɡz",
    "fɹaɪ.tənd ɔl ðə dɔɡz ɑn ðə ɹɑ.ki ɹoʊd tə dʌb.ə.lɪn",
  ],
  [
    "ɪn mʌ.lɪŋ.ɡɑɹ ðæt naɪt aɪ ɹɛs.tɪd lɪmz soʊ wɪ.ɹi",
    "stɑɹ.tɪd baɪ deɪ.laɪt wɪð spɪ.ɹɪts laɪt ænd ɛ.ɹi",
    "tʊk ə dɹɑp əv ðə pjʊɹ tə kip maɪ spɪ.ɹɪts fɹʌm sɪŋ.kɪŋ",
    "ðæts ən aɪ.ɹɪʃ.mænz kjʊɹ wɛn.ɛ.vɚ hiz fɔɹ θɪŋ.kɪŋ",
    "tə si ðə læ.siz smaɪl læ.fɪŋ ɔl ðə waɪl",
    "æt maɪ kɑ.mɪ.kəl staɪl sɛt maɪ hɑɹt ə.bʌb.ə.lɪŋ",
    "ðeɪ æskt ɪf aɪ wəz haɪɹd ðə weɪ.dʒɪz aɪ ɹɪ.kwaɪɹd",
    "tɪl aɪ wəz ɔl.moʊst taɪɹd əv ðə ɹɑ.ki ɹoʊd tə dʌb.ə.lɪn",
  ],
  [
    "ɪn dʌb.ə.lɪn nɛkst ə.ɹaɪvd aɪ θɔt ɪt wəz ə pɪ.ti",
    "tə bi soʊ sun dɪ.pɹaɪvd ə vju əv ðæt faɪn sɪ.ti",
    "ðɛn aɪ tʊk ə stɹoʊl ɔl ə.mʌŋ ðə kwɑ.lɪ.ti",
    "maɪ bʌn.dəl ðɛn wəz stoʊl ɪn ə nit loʊ.kæ.lɪ.ti",
    "sʌm.θɪŋ kɹɔst maɪ maɪnd ðɛn aɪ lʊkt bɪ.haɪnd",
    "noʊ bʌn.dəl kʊd aɪ faɪnd ə.pɑn maɪ stɪk ə.wɑb.ə.lɪŋ",
    "ɪn.kwaɪ.ɹɪŋ fɔɹ ðə ɹoʊɡ ðeɪ sɛd maɪ kɑ.nɔt bɹoʊɡ",
    "wʌ.zənt mʌtʃ ɪn voʊɡ ɑn ðə ɹɑ.ki ɹoʊd tə dʌb.ə.lɪn",
  ],
  [
    "aɪ sun ɡɑt aʊt əv ðæt maɪ spɪ.ɹɪts nɛ.vɚ feɪ.lɪŋ",
    "læn.dɪd ɑn ðə ki dʒʌst æz ðə ʃɪp wəz seɪ.lɪŋ",
    "ðə kæp.tɪn æt mi ɹɔɹd sɛd noʊ ɹum hæd hi",
    "bʌt wɛn aɪ lipt ə.bɔɹd ðeɪ ə kæ.bɪn faʊnd fɔɹ pæ.di",
    "daʊn ə.mʌŋ ðə pɪɡz aɪ pleɪd sʌtʃ ɹʌ.mi ɹɪɡz",
    "dænst sʌm hɑɹ.ti dʒɪɡz wɪð wɔ.tɚ ɹaʊnd mi bʌb.ə.lɪŋ",
    "wɛn ɔf hɑ.li.hɛd aɪ wɪʃt maɪ.sɛlf wəz dɛd",
    "ɔɹ seɪf.li pʊt ɪn bɛd ɑn ðə ɹɑ.ki ɹoʊd tə dʌb.ə.lɪn",
  ],
  [
    "ðə bɔɪz əv lɪ.vɚ.pul wɛn ɑn ðə dɑk aɪ læn.dɪd",
    "kɔld maɪ.sɛlf ə ful aɪ kʊd noʊ lɔŋ.ɡɚ stænd ɪt",
    "maɪ blʌd bɪ.ɡæn tə bɔɪl maɪ tɛm.pɚ aɪ wəz lu.zɪŋ",
    "ænd pʊɹ oʊld ɛ.ɹɪnz aɪl ðeɪ ɔl bɪ.ɡæn ə.bju.zɪŋ",
    "hə.ɹɑ maɪ bɔɪz sɛz aɪ maɪ ʃɪ.leɪ.li aɪ lɛt flaɪ",
    "sʌm ɡɔl.weɪ bɔɪz wɚ baɪ ðeɪ sɔ aɪ wəz ə.hɑb.ə.lɪŋ",
    "wɪð ə laʊd hə.ɹɑ ðeɪ dʒɔɪnd mi ɪn ðə fɹeɪ",
    "fɔ ə bæ.lə klɪɹ ðə weɪ fɔɹ ðə ɹɑ.ki ɹoʊd tə dʌb.ə.lɪn",
  ],
];
const refrain = [
  "wʌn tu θɹi fɔɹ faɪv hʌnt ðə hɛɹ ænd tɝn hɚ",
  "daʊn ðə ɹɑ.ki ɹoʊd ænd ɔl ðə weɪ tə dʌb.ə.lɪn",
  "wæk fɑl lɑl lə ɹɑ",
];

export function rockySyllables(line: number): Syllable[] {
  const slot = line % 11;
  const singing = slot < 8 ? verses[Math.floor(line / 11)][slot] : refrain[slot - 8];
  return singing.split(" ").flatMap((word) => {
    const parts = word.split(".");
    return parts.map((text, index) => {
      const sounds = tokenizeIpa(text);
      const vowels = sounds.filter((s) => /^[ɑæʌəɛɝɚɪiuʊɔaeo]/u.test(s.ipa));
      if (vowels.length !== 1) throw new Error("Invalid sung syllable " + text);
      const at = sounds.indexOf(vowels[0]);
      return {
        text,
        onset: sounds.slice(0, at),
        nucleus: { ...sounds[at], stress: text.includes("ə") ? 0 : 1 },
        coda: sounds.slice(at + 1),
        wordEnd: index === parts.length - 1,
        phraseEnd: false,
      };
    });
  });
}
