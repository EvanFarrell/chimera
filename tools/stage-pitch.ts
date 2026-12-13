export function pitchedFraction(samples: ArrayLike<number>, sampleRate: number) {
  const stride = Math.round(sampleRate / 8000);
  const rate = sampleRate / stride;
  const size = Math.round(rate * 0.05);
  const signal = new Float32Array(size);
  let pitched = 0;
  let total = 0;
  for (let offset = 0; offset + size * stride <= samples.length; offset += stride * size) {
    total++;
    let power = 0;
    for (let i = 0; i < size; i++) {
      const sample = samples[offset + stride * i];
      signal[i] = sample;
      power += sample * sample;
    }
    if (power < size * 0.0001) continue;
    for (let lag = Math.floor(rate / 430); lag <= rate / 85; lag++) {
      let cross = 0,
        energy = 0;
      for (let i = lag; i < size; i++) {
        const a = signal[i],
          b = signal[i - lag];
        cross += a * b;
        energy += a * a + b * b;
      }
      if (2 * cross > 0.65 * energy) {
        pitched++;
        break;
      }
    }
  }
  return pitched / Math.max(total, 1);
}
