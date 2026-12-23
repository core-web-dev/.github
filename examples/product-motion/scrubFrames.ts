export const firstFrame = 51;
export const lastFrame = 1250;
export const packFrames = 48;
export const stride = 4;
const travel = lastFrame - firstFrame;

// Keep subpixel precision between pointer events. Rounding each movement
// would swallow slow gestures on a high refresh rate phone.
export function dragFrame(start: number, pixels: number, height: number) {
  return Math.max(firstFrame, Math.min(lastFrame, start + (pixels * travel) / (7 * height)));
}

export const framePack = (frame: number) => Math.floor((frame - firstFrame) / packFrames);

// A stream often spans several frames. Publish each complete frame as it
// arrives and keep just the unfinished tail for the next chunk.
export async function unpack(
  body: ReadableStream<Uint8Array>,
  pack: number,
  detail: boolean,
  accept: (frame: number, image: Blob) => void,
) {
  const reader = body.getReader();
  const first = firstFrame + packFrames * pack;
  let index = 0,
    tail = new Uint8Array();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      const bytes = new Uint8Array(tail.length + value.length);
      bytes.set(tail);
      bytes.set(value, tail.length);
      const view = new DataView(bytes.buffer);
      let offset = 0;
      while (offset + 12 <= bytes.length) {
        if (view.getUint32(offset) !== 0x52494646 || view.getUint32(offset + 8) !== 0x57454250)
          throw new Error('Invalid WebP frame');
        const size = 8 + view.getUint32(offset + 4, true);
        if (size < 12 || size > 1024 * 1024) throw new Error('Invalid WebP length');
        if (offset + size > bytes.length) break;
        while ((index % stride !== 0) !== detail) index++;
        if (index >= packFrames) throw new Error('Too many frames');
        accept(
          first + index,
          new Blob([bytes.subarray(offset, offset + size)], { type: 'image/webp' }),
        );
        index++;
        offset += size;
      }
      tail = bytes.slice(offset);
    }
    if (tail.length || index !== (detail ? packFrames : packFrames - stride + 1))
      throw new Error('Incomplete scrub pack');
  } finally {
    reader.releaseLock();
  }
}
