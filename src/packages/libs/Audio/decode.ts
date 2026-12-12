/**
 * Decodes a recording (WebM/Opus from MediaRecorder) into mono samples at `sampleRate`. Needs a page
 * with Web Audio (the offscreen document), not the service worker.
 * @param blob - the recorded audio
 * @param sampleRate - target rate, such as 16000
 */
export async function decodeToMono(blob: Blob, sampleRate: number): Promise<Float32Array> {
  const context = new AudioContext({ sampleRate });
  try {
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    if (decoded.numberOfChannels === 1) return decoded.getChannelData(0).slice();
    const mono = new Float32Array(decoded.length);
    for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
      const data = decoded.getChannelData(channel);
      for (let index = 0; index < data.length; index += 1) mono[index] = (mono[index] ?? 0) + (data[index] ?? 0) / decoded.numberOfChannels;
    }
    return mono;
  } finally {
    await context.close();
  }
}
