/**
 * 16-bit PCM WAV file of mono samples
 * @param samples - mono samples in [-1, 1]
 * @param sampleRate - such as 16000
 */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeAscii = (offset: number, text: string) => {
    for (let index = 0; index < text.length; index += 1) view.setUint8(offset + index, text.charCodeAt(index));
  };
  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index] ?? 0));
    view.setInt16(44 + index * bytesPerSample, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return buffer;
}

/** Base64 of binary data, in slices so a long chunk does not overflow the call stack. */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const sliceSize = 0x8000;
  let binary = '';
  for (let index = 0; index < bytes.length; index += sliceSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + sliceSize));
  }
  return btoa(binary);
}

/**
 * Samples of `[startMs, startMs + durationMs)` of a mono signal
 * @param samples - the whole signal
 * @param sampleRate - its rate
 */
export function sliceSamples(samples: Float32Array, sampleRate: number, startMs: number, durationMs: number): Float32Array {
  const start = Math.floor((startMs / 1000) * sampleRate);
  const end = Math.min(samples.length, Math.floor(((startMs + durationMs) / 1000) * sampleRate));
  return samples.subarray(start, end);
}
