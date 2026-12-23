export function phoneOrbit(
  canvas: HTMLCanvasElement,
  folder: string,
  busy: (loading: boolean) => void,
) {
  // A contact sheet contains six 5° views. Only keep the current sheet and
  // neighbours. The phone never has to allocate a 3D context for the orbit.
  let frame = 0,
    raf = 0,
    key = '',
    drawn = -1;
  const sheets = new Map<number, HTMLImageElement>();
  function reset() {
    cancelAnimationFrame(raf);
    raf = 0;
    drawn = -1;
    frame = 0;
    sheets.clear();
    canvas.hidden = true;
    busy(false);
  }
  function show(next: number) {
    frame = ((Math.round(next) % 72) + 72) % 72;
    const mode = innerWidth > innerHeight ? 'wide' : 'portrait';
    if (mode !== key) {
      sheets.clear();
      key = mode;
      drawn = -1;
    }
    const current = Math.floor(frame / 6);
    const keep = [current, (current + 1) % 12, (current + 11) % 12];
    for (const n of sheets.keys()) if (!keep.includes(n)) sheets.delete(n);
    for (const n of keep) {
      if (sheets.has(n)) continue;
      const image = new Image();
      sheets.set(n, image);
      image.decoding = 'async';
      image.addEventListener('load', () => {
        if (sheets.get(n) === image && Math.floor(frame / 6) === n) show(frame);
      });
      image.addEventListener('error', () => {
        if (sheets.get(n) === image && Math.floor(frame / 6) === n) reset();
      });
      image.src = folder + 'orbit/' + mode + '-' + n + '.webp';
    }
    const image = sheets.get(current);
    if (!image?.complete || !image.naturalWidth) {
      if (drawn === -1) busy(true);
      return false;
    }
    if (drawn === frame) return true;
    const w = image.naturalWidth / 3,
      h = image.naturalHeight / 2;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    canvas
      .getContext('2d', { alpha: false })
      ?.drawImage(image, (frame % 3) * w, Math.floor((frame % 6) / 3) * h, w, h, 0, 0, w, h);
    canvas.hidden = false;
    busy(false);
    drawn = frame;
    return true;
  }
  function grab() {
    cancelAnimationFrame(raf);
    raf = 0;
    return frame;
  }
  function spin() {
    if (raf) {
      grab();
      return;
    }
    const from = frame;
    let last = 0,
      traveled = 0;
    const animate = (now: number) => {
      if (show(from + traveled)) {
        if (traveled >= 72) {
          reset();
          return;
        }
        if (last) traveled += Math.min(now - last, 66) * 0.018;
      }
      last = now;
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
  }
  return { grab, show, spin, reset };
}
