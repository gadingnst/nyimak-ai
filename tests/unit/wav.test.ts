import { describe, expect, it } from 'vitest';

import { arrayBufferToBase64, encodeWav, sliceSamples } from '@/packages/libs/Audio/wav';

describe('encodeWav', () => {
  it('writes a 16-bit PCM mono header and clamped samples', () => {
    const buffer = encodeWav(new Float32Array([0, 1, -1, 2]), 16_000);
    const view = new DataView(buffer);
    const ascii = (offset: number) => String.fromCharCode(...new Uint8Array(buffer, offset, 4));
    expect(buffer.byteLength).toBe(44 + 8);
    expect(ascii(0)).toBe('RIFF');
    expect(ascii(8)).toBe('WAVE');
    expect(view.getUint16(20, true)).toBe(1);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16_000);
    expect(view.getUint32(28, true)).toBe(32_000);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(8);
    expect([0, 1, 2, 3].map(index => view.getInt16(44 + index * 2, true))).toEqual([0, 32767, -32768, 32767]);
  });
});

describe('arrayBufferToBase64', () => {
  it('matches Node for a buffer larger than one slice', () => {
    const bytes = new Uint8Array(100_000).map((_, index) => index % 251);
    expect(arrayBufferToBase64(bytes.buffer)).toBe(Buffer.from(bytes).toString('base64'));
  });
});

describe('sliceSamples', () => {
  it('cuts by time and stops at the end', () => {
    const samples = new Float32Array(16_000 * 3).map((_, index) => index);
    const middle = sliceSamples(samples, 16_000, 1_000, 1_000);
    expect(middle.length).toBe(16_000);
    expect(middle[0]).toBe(16_000);
    expect(sliceSamples(samples, 16_000, 2_500, 10_000).length).toBe(8_000);
  });
});
