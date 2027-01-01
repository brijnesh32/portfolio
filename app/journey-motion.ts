import gsap from "gsap";

const ease = gsap.parseEase("power2.inOut");
const clamp01 = gsap.utils.clamp(0, 1);

// The stills use the source images directly. These smaller 16:9 textures are only for the tunnel.
const ART_W = 960;
const ART_H = 540;
const EXITS = [[496, 270], [474, 255], [497, 281]]; // the monitor each scene is left through, in texture pixels
const BUDGET = 170000; // canvas pixels
const BLOCK = 2; // pixels sharing a tunnel ray and a dither threshold
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// The tunnel between two scenes. Its cross-section is measured in half-widths round the axis:
// a flat floor, straight walls and a low elliptical vault. Depth 1 is the scene being left.
const FLOOR = 0.42;
const SPRING = -0.05;
const RISE = 0.5;
const HOLE = 0.16; // half-width of the exit on the resting scene, in screen half-widths
const END = 2.3; // depth at which the next scene waits
const RIB = 0.3; // depth between arches
const HORIZON = 0.56; // where the tunnel's far end settles, down the stage
const TIERS = [18, 34, 54, 80, 112, 150]; // stone brightness, in flat steps
const TORCH_DEPTHS = [1.28, 1.88];
const MOTES = Array.from({ length: 18 }, (_, index) => [
  (((index * 37) % 19) / 9.5 - 1) * 0.8,
  (((index * 53) % 17) / 8.5 - 1) * 0.3,
  1.05 + (((index * 29) % 23) / 23) * (END - 1.1),
]);
const FLIGHT_START = 0.05;
const FLIGHT_END = 0.68;

type Palette = { stone: number[]; accent: number; flame: number };

function phase(progress: number, start: number, end: number) {
  return ease(clamp01((progress - start) / (end - start)));
}

function pack(red: number, green: number, blue: number) {
  return (0xff000000 | (Math.min(255, blue) << 16) | (Math.min(255, green) << 8) | Math.min(255, red)) >>> 0;
}

// How far the tunnel's wall is from its axis along a screen direction, in half-widths.
function reach(dx: number, dy: number) {
  const wall = 1 / Math.max(Math.abs(dx), 1e-6);
  if (dy > 0) return Math.min(wall, FLOOR / dy);
  if (wall * dy >= SPRING) return wall;
  const a = dx * dx + (dy * dy) / (RISE * RISE);
  const b = (-2 * dy * SPRING) / (RISE * RISE);
  const c = (SPRING * SPRING) / (RISE * RISE) - 1;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

// Each tunnel is built from the colours of the scene it leads to: its average colour
// becomes the stone, its most vivid colour the torches.
function readPalette(texture: Uint32Array): Palette {
  let red = 0, green = 0, blue = 0, vivid = 0, accent = [255, 200, 120];
  for (let y = 0; y < ART_H; y++) {
    for (let x = 0; x < ART_W; x++) {
      const pixel = texture[y * ART_W + x];
      const r = pixel & 255, g = (pixel >> 8) & 255, b = (pixel >> 16) & 255;
      const high = Math.max(r, g, b);
      const score = (high - Math.min(r, g, b)) * high;
      red += r; green += g; blue += b;
      if (score > vivid) { vivid = score; accent = [r, g, b]; }
    }
  }
  const peak = Math.max(red, green, blue, 1);
  const tint = [red / peak, green / peak, blue / peak];
  return {
    stone: TIERS.map((level) => pack(...tint.map((channel) => Math.round(level * (0.8 * channel + 0.2))) as [number, number, number])),
    accent: pack(accent[0], accent[1], accent[2]),
    flame: pack(...accent.map((channel) => Math.round(channel * 0.35 + 166)) as [number, number, number]),
  };
}

function createPainter(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const context = canvas.getContext("2d");
  const reader = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!context || !reader) return null;

  reader.canvas.width = ART_W;
  reader.canvas.height = ART_H;
  reader.imageSmoothingEnabled = false;
  const textures = images.map((image) => {
    reader.drawImage(image, 0, 0, ART_W, ART_H);
    return new Uint32Array(reader.getImageData(0, 0, ART_W, ART_H).data.buffer);
  });
  const palettes = textures.map(readPalette);

  let width = 0, height = 0, left = 0, top = 0, unit = 1, portalEnd = 1.5;
  let frame = context.createImageData(1, 1);
  let out = new Uint32Array(frame.data.buffer);
  let front = new Uint8Array(1);

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return false;
    const fit = Math.max(box.width / ART_W, box.height / ART_H);
    const artWidth = box.width / fit, artHeight = box.height / fit;
    unit = Math.min(1, Math.sqrt(BUDGET / (artWidth * artHeight))); // canvas pixels to one art pixel
    width = Math.round(artWidth * unit);
    height = Math.round(artHeight * unit);
    left = (ART_W - artWidth) / 2;
    top = (ART_H - artHeight) / 2;
    canvas.width = width;
    canvas.height = height;
    context!.imageSmoothingEnabled = false;
    frame = context!.createImageData(width, height);
    out = new Uint32Array(frame.data.buffer);
    front = new Uint8Array(width * height);

    // The far opening has to grow until it clears every corner of the stage.
    const half = width / 2, endY = height * HORIZON;
    portalEnd = 1.06 * Math.max(...[[0, 0], [width, 0], [0, height], [width, height]].map(([x, y]) => {
      const dx = (x - half) / half, dy = (y - endY) / half;
      return 1 / reach(dx, dy);
    }));
    return true;
  }

  function texel(texture: Uint32Array, artX: number, artY: number) {
    const x = Math.min(ART_W - 1, Math.max(0, Math.floor(artX)));
    const y = Math.min(ART_H - 1, Math.max(0, Math.floor(artY)));
    return texture[y * ART_W + x];
  }

  function block(x: number, y: number, w: number, h: number, colour: number) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(width, Math.round(x + w)), y1 = Math.min(height, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        if (!front[py * width + px]) out[py * width + px] = colour;
      }
    }
  }

  // The flight: into the scene's exit, down the tunnel, out into the next scene waiting at
  // its far end. Every pixel is a ray from the camera, so the walls, the arches and the far
  // opening are in true perspective.
  function paintFlight(scene: number, next: number, travel: number) {
    const from = palettes[scene], to = palettes[next];
    const outgoingTexture = textures[scene], incomingTexture = textures[next];
    const half = width / 2, endX = half, endY = height * HORIZON;
    const portalStart = HOLE / END;
    const portal = portalStart * (portalEnd / portalStart) ** (travel ** 1.8);
    const camera = END - HOLE / portal;
    const near = 1 - camera; // distance still to go to the scene being left
    const turn = phase(travel, 0.08, 0.5);
    const exit = EXITS[scene];
    const vanishX = gsap.utils.interpolate((exit[0] - left) * unit, endX, turn);
    const vanishY = gsap.utils.interpolate((exit[1] - top) * unit, endY, turn);
    const open = clamp01(travel / 0.06);
    const eaten = near > 0 ? clamp01((1 / near - 1.2) / 1.6) : 1;
    const arriving = Math.min(1, 1.3 * portal);
    const fade = clamp01((travel - 0.86) / 0.14);
    const far = Math.hypot(Math.max(vanishX, width - vanishX), Math.max(vanishY, height - vanishY)) / half;
    const last = TIERS.length - 1;

    for (let y0 = 0, blockY = 0; y0 < height; y0 += BLOCK, blockY++) {
      const y1 = Math.min(y0 + BLOCK, height);
      const dy = (y0 + BLOCK / 2 - vanishY) / half;
      for (let x0 = 0, blockX = 0; x0 < width; x0 += BLOCK, blockX++) {
        const x1 = Math.min(x0 + BLOCK, width);
        const dx = (x0 + BLOCK / 2 - vanishX) / half;
        const grain = (BAYER[(blockY & 3) * 4 + (blockX & 3)] + 0.5) / 16;
        const spread = (0.76 * Math.sqrt(dx * dx + dy * dy)) / far + 0.24 * grain;
        const radius = reach(dx, dy);
        const distance = radius * HOLE;
        const depth = camera + distance;
        const leaving = near > 0 && !(depth > 1 && grain < open) && eaten <= spread;
        const entering = depth >= END || fade > spread;

        // The portal edge is drawn in blocks, but the artwork inside still uses every pixel.
        if (leaving || entering) {
          for (let py = y0; py < y1; py++) {
            const offsetY = py + 0.5 - vanishY;
            for (let px = x0; px < x1; px++) {
              const index = py * width + px;
              const offsetX = px + 0.5 - vanishX;
              front[index] = Number(leaving);
              if (leaving) {
                out[index] = texel(outgoingTexture, exit[0] + (offsetX * near) / unit, exit[1] + (offsetY * near) / unit);
              } else {
                const x = endX + offsetX / arriving, y = endY + offsetY / arriving;
                out[index] = x >= 0 && y >= 0 && x < width && y < height
                  ? texel(incomingTexture, left + x / unit, top + y / unit)
                  : to.stone[0];
              }
            }
          }
          continue;
        }

        // The tunnel's stone.
        const x = radius * dx, y = radius * dy;
        const onFloor = y > FLOOR - 1e-4, onVault = y < SPRING - 1e-4;
        const course = onFloor ? x / 0.28 : onVault ? Math.atan2((SPRING - y) / RISE, x) / 0.2 : y / 0.13;
        const row = Math.floor(course);
        const along = depth / 0.2 + (row & 1) * 0.5;
        const stone = Math.floor(along);
        const rib = (((depth - 1) % RIB) + RIB) % RIB;
        let glow = 0;
        for (const torch of TORCH_DEPTHS) glow = Math.max(glow, 1 - Math.abs(depth - torch) / 0.3);
        // Lit in flat steps: brighter near the camera, by the torches and toward the far end.
        let light = 0.34 + 0.3 * (1 - clamp01(distance / 0.9))
          + glow * (onFloor ? 0.14 : 0.3)
          + 0.3 * clamp01(1 - (END - depth) / 0.45)
          + ((((row * 73856093) ^ (stone * 19349663)) & 255) > 170 ? 0.1 : 0);
        if (course - row < 0.14 || along - stone < 0.1) light -= 0.2;
        if (rib < 0.06) light += 0.22;
        else if (rib < 0.09) light -= 0.3;
        const tier = Math.round(clamp01(light) * last);
        const colour = ((depth - 1) / 0.2 > grain ? to : from).stone[tier];
        for (let py = y0; py < y1; py++) {
          const offset = py * width;
          out.fill(colour, offset + x0, offset + x1);
          front.fill(0, offset + x0, offset + x1);
        }
      }
    }

    // Torches on both walls and motes in the air, each at its own depth.
    for (const torch of TORCH_DEPTHS) {
      const ahead = torch - camera;
      if (ahead < 0.05) continue;
      const span = (HOLE / ahead) * half;
      const size = Math.max(BLOCK, Math.round((span * 0.075) / BLOCK) * BLOCK);
      for (const side of [-1, 1]) {
        const x = vanishX + side * 0.93 * span, y = vanishY + (SPRING - 0.08) * span;
        block(x - size / 4, y, size / 2, size * 1.5, to.stone[0]);
        block(x - size / 2, y - size, size, size, to.accent);
        block(x - size / 4, y - size / 2, size / 2, size / 2, to.flame);
      }
    }
    for (const [x, y, depth] of MOTES) {
      const ahead = depth - camera;
      if (ahead < 0.06) continue;
      const span = (HOLE / ahead) * half;
      const size = ahead < 0.3 ? BLOCK * 2 : BLOCK;
      block(vanishX + x * span, vanishY + y * span, size, size, to.accent);
    }
    context!.putImageData(frame, 0, 0);
  }

  return { resize, paintFlight };
}

export function createJourneyRenderer(
  stage: HTMLElement,
  chapterCount: number,
  reducedMotion: boolean,
  updateActiveChapter: (index: number) => void,
) {
  const backgrounds = Array.from(stage.querySelectorAll<HTMLImageElement>(".journey-backdrop"));
  const chapters = Array.from(stage.querySelectorAll<HTMLElement>(".journey-chapter"));
  const canvas = stage.querySelector<HTMLCanvasElement>(".journey-canvas");
  let painter: ReturnType<typeof createPainter> = null;
  let lastSegment = -1;
  let lastActiveChapter = -2;
  let lastBackdrop = -1;
  let lastIncoming = -1;
  let lastProgress = 0;
  let disposed = false;

  function draw(progress: number) {
    lastProgress = progress;
    const position = progress * (chapterCount + 1);
    const segment = Math.min(chapterCount, Math.floor(position));
    const local = position - segment;
    const next = segment - 1;
    const previous = segment - 2;
    const introExit = segment === 0 ? 0 : segment === 1 ? phase(local, 0, 0.42) : 1;
    const reveal = phase(local, 0.35, 0.62);
    const travel = clamp01((local - FLIGHT_START) / (FLIGHT_END - FLIGHT_START));
    const crossfade = segment >= 2 && (reducedMotion || !painter);
    const backdrop = segment < 2 ? 0 : crossfade || travel < 0.92 ? previous : next;
    const incoming = crossfade ? next : -1;
    const flying = segment >= 2 && !crossfade && travel > 0 && travel < 1;
    const arrived = reducedMotion || segment === 1 ? reveal >= 0.5 : local >= 0.55;
    const active = segment === 0 ? -1 : arrived ? next : previous;
    const uiStart = segment === 1 ? 0.4 : 0.63;

    if (segment !== lastSegment) {
      chapters.forEach((chapter, index) => {
        chapter.dataset.layer = index === previous ? "base" : index === next ? "incoming" : "hidden";
      });
      lastSegment = segment;
    }

    if (backdrop !== lastBackdrop || incoming !== lastIncoming) {
      backgrounds.forEach((image, index) => {
        image.dataset.layer = index === backdrop ? "base" : index === incoming ? "incoming" : "hidden";
      });
      lastBackdrop = backdrop;
      lastIncoming = incoming;
    }

    if (active !== lastActiveChapter) {
      updateActiveChapter(active);
      lastActiveChapter = active;
    }

    // The canvas, the masks and the rail all come from the same scroll position.
    const introVisibility = introExit === 1 ? "hidden" : "visible";
    if (stage.dataset.intro !== introVisibility) stage.dataset.intro = introVisibility;
    const properties = {
      "intro-dot": reducedMotion ? 1 : 1 - introExit,
      "intro-opacity": reducedMotion ? 1 - introExit : 1,
      "intro-y": `${reducedMotion ? 0 : -20 * introExit}px`,
      "base-dark": 0.75 * (1 - introExit),
      "scene-mix": crossfade ? reveal : 0,
      "flight-opacity": flying ? phase(travel, 0, 0.06) * (1 - phase(travel, 0.94, 1)) : 0,
      "rail-opacity": phase(introExit, 0.2, 1),
      "rail-progress": clamp01((position - 1.5) / Math.max(1, chapterCount - 1)),
      "base-ui": reducedMotion ? 1 - reveal : 1 - phase(local, 0, 0.06),
      "card-outline": phase(local, uiStart, uiStart + 0.08),
      "card-image": phase(local, uiStart + 0.025, uiStart + 0.1),
      "chapter-title": phase(local, uiStart + 0.045, uiStart + 0.11),
      "chapter-subtitle": phase(local, uiStart + 0.065, uiStart + 0.12),
      "incoming-ui": reveal,
    };

    for (const [name, value] of Object.entries(properties)) {
      stage.style.setProperty(`--${name}`, String(value));
    }
    if (flying) painter?.paintFlight(previous, next, travel);
  }

  function repaint() {
    if (!painter?.resize()) return;
    draw(lastProgress);
  }

  const resizes = new ResizeObserver(repaint);
  if (canvas && !reducedMotion && backgrounds.length === chapterCount) {
    void Promise.allSettled(backgrounds.map((image) => image.decode())).then((results) => {
      if (disposed || results.some((result) => result.status === "rejected")) return;
      painter = createPainter(canvas, backgrounds);
      repaint();
      resizes.observe(canvas);
    });
  }

  return {
    draw,
    dispose: () => {
      disposed = true;
      resizes.disconnect();
    },
  };
}
