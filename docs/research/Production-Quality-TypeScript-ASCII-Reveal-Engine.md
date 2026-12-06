# Production-Quality TypeScript ASCII Reveal Engine

## Summary

This proposal defines a standalone Canvas 2D engine that replaces selected regions of a photograph with cached ASCII art. It supports an introductory diagonal sweep and a feathered pointer-local circular reveal using the same luminance cache.

The engine samples image pixels only when the source image, canvas geometry, or ASCII configuration changes. Animation frames update masks and composite cached layers without repeatedly reading the full image. The photograph is removed inside each reveal region using `destination-out`; the ASCII layer is then drawn through the same mask.

The implementation is portable and does not assume any existing repository structure. A separate coding agent should inspect the target layout, CSS stacking contexts, image-loading policy, GSAP lifecycle, and Next.js component boundaries before integration.

## 1. Architecture

### 1.1 Layer model

The engine owns one visible canvas and three internal canvases:

| Layer | Purpose | Rebuilt |
|---|---|---|
| Photo layer | Photograph drawn with resolved object-fit geometry | On resize or image change |
| ASCII layer | Transparent cached ASCII rendering | On resize, image change, or ASCII settings change |
| Mask layer | Current sweep or pointer alpha mask | Every active frame |
| Output canvas | Final photograph/ASCII composite | Every rendered frame |

The frame pipeline is:

1. Copy the cached photograph to the output.
2. Apply the mask with `destination-out`, removing photograph pixels according to mask alpha.
3. Clip the cached ASCII layer with the same mask using `destination-in`.
4. Draw the clipped ASCII result onto the output.

This is replacement rather than a translucent text overlay. At fully revealed mask pixels, the original photograph contributes no pixels.

### 1.2 Data flow

```text
Image source
    |
    +--> Resolve object-fit/object-position geometry
    |
    +--> Draw cached photograph layer
    |
    +--> Sample one luminance value per ASCII cell
             |
             +--> Density character mapping
             +--> Optional conservative background suppression
             |
             +--> Draw cached ASCII layer

SweepMask or PointerMask
    |
    +--> Draw grayscale alpha mask each frame
             |
             +--> Remove photograph
             +--> Admit ASCII
```

### 1.3 Responsibilities

**`AsciiRevealEngine`**

- Loads or accepts an image.
- Owns canvases and rendering contexts.
- Resolves CSS-style image geometry.
- Builds the luminance cache.
- Builds the ASCII layer.
- Runs and stops the animation loop.
- Handles resizing and DPR.
- Composites the active mask.
- Exposes lifecycle and control APIs.

**Mask implementations**

- Contain effect-specific state.
- Render alpha into the mask context.
- Do not access source image pixels.
- Share one interface.
- Can be driven internally or externally by GSAP.

**Pure functions**

- Object-fit geometry.
- Object-position resolution.
- Luminance calculation.
- Density-character mapping.
- Clamping and interpolation.
- Sweep signed-distance calculations.
- Pointer-circle alpha calculations.

## 2. Rendering and Compositing

### 2.1 Cached luminance sampling

The image is sampled once per ASCII cell, not once per display pixel. If a 1,200 × 1,600 portrait uses a 10 CSS-pixel cell size, the engine samples approximately 19,200 cells instead of 1.92 million pixels.

Sampling is performed from the photo layer after object-fit and object-position have been resolved. Consequently:

- The sampled pixels match the displayed crop.
- `cover` cropping is reflected in the ASCII.
- `contain` letterboxing is not sampled as image content.
- Responsive changes rebuild both layers consistently.

The cache stores compact typed arrays:

- Character index per cell.
- Alpha per cell.
- Optional luminance per cell for debugging or future remapping.

### 2.2 Correct coordinate spaces

The public API and masks operate in CSS pixels. Internal canvases operate in device pixels.

For a canvas displayed at `width × height` CSS pixels and DPR `d`:

```text
canvas.width  = round(width × d)
canvas.height = round(height × d)
context transform = scale(d, d)
```

All drawing commands can then use CSS-pixel coordinates. Pointer coordinates must be converted from client space:

```text
x = event.clientX - canvas.getBoundingClientRect().left
y = event.clientY - canvas.getBoundingClientRect().top
```

If CSS transforms resize or distort the element independently of its layout box, scale coordinates using the ratio between the engine’s logical size and the current bounding rectangle.

### 2.3 Feathered replacement

A mask alpha of:

- `0` retains 100% photograph and admits 0% ASCII.
- `1` removes 100% photograph and admits 100% ASCII.
- `0.5` removes half the photograph alpha and admits half the ASCII alpha.

Both operations use the same mask. This prevents a halo caused by mismatched reveal boundaries.

### 2.4 CSS masking

The Canvas 2D implementation is authoritative and works as a self-contained renderer. If the production design requires the original photograph to remain a semantic DOM `<img>`, the mask canvas may instead be exposed as a CSS mask source:

```css
.portrait-image {
  mask-image: var(--ascii-mask);
  mask-mode: alpha;
  mask-repeat: no-repeat;
  mask-size: 100% 100%;

  -webkit-mask-image: var(--ascii-mask);
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-size: 100% 100%;
}
```

That variant requires an inverted mask for the photograph and a normal mask for the ASCII canvas. Updating a CSS mask via a per-frame data URL is inefficient and should not be used. A dedicated mask canvas connected through browser-specific APIs is also less portable than Canvas compositing.

For a cinematic portfolio, the recommended arrangement is:

- Keep the real `<img>` in the DOM for semantics and fallback.
- Hide it visually only after the canvas has successfully built its caches.
- Let the visible canvas render both photograph and ASCII.
- Restore the `<img>` if initialization fails.
- Preserve the image’s `alt` text independently of the canvas.

## 3. Standalone TypeScript Implementation

### 3.1 Engine source

```typescript
export type ObjectFitMode = "cover" | "contain" | "fill" | "none" | "scale-down";

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface DrawRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export interface ObjectPosition {
  x: number;
  y: number;
}

export interface BackgroundSuppressionOptions {
  /**
   * Suppress cells darker than this normalized luminance.
   * Disabled when undefined.
   */
  maxDarkLuminance?: number;

  /**
   * For dark cells only, retain cells with enough green-channel dominance.
   * Useful when the subject has green rim lighting against a baked dark field.
   */
  preserveGreenDominance?: number;

  /**
   * Soft transition width around maxDarkLuminance.
   */
  feather?: number;
}

export interface AsciiStyleOptions {
  characters?: string;
  cellSize?: number;
  fontFamily?: string;
  fontWeight?: string | number;
  foreground?: string;
  invertDensity?: boolean;
  minAlpha?: number;
  maxAlpha?: number;
  backgroundSuppression?: BackgroundSuppressionOptions;
}

export interface AsciiRevealEngineOptions {
  fit?: ObjectFitMode;
  position?: string | ObjectPosition;
  maxDevicePixelRatio?: number;
  ascii?: AsciiStyleOptions;
  respectReducedMotion?: boolean;
  autoResize?: boolean;
  clearColor?: string | null;
  onError?: (error: Error) => void;
}

export interface RevealMask {
  readonly kind: string;
  active: boolean;
  update(deltaSeconds: number): boolean;
  draw(
    context: CanvasRenderingContext2D,
    size: Size,
    devicePixelRatio: number
  ): void;
  resize?(size: Size): void;
  reset?(): void;
  dispose?(): void;
}

export interface SweepMaskOptions {
  angleRadians?: number;
  feather?: number;
  progress?: number;
}

export interface PointerMaskOptions {
  radius?: number;
  feather?: number;
  smoothing?: number;
}

export interface RenderStats {
  columns: number;
  rows: number;
  sampledCells: number;
  devicePixelRatio: number;
}

const DEFAULT_ASCII = " .,:;irsXA253hMHGS#9B&@";

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge0 === edge1) return value < edge0 ? 0 : 1;
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function luminance(r: number, g: number, b: number): number {
  // sRGB luminance approximation. Inputs and output are normalized.
  return (
    0.2126 * (r / 255) +
    0.7152 * (g / 255) +
    0.0722 * (b / 255)
  );
}

export function densityIndex(
  normalizedLuminance: number,
  characterCount: number,
  invert = false
): number {
  if (characterCount <= 1) return 0;
  const value = invert
    ? clamp(normalizedLuminance)
    : 1 - clamp(normalizedLuminance);

  return Math.round(value * (characterCount - 1));
}

export function parseObjectPosition(
  value: string | ObjectPosition | undefined
): ObjectPosition {
  if (!value) return { x: 0.5, y: 0.5 };

  if (typeof value !== "string") {
    return {
      x: clamp(value.x),
      y: clamp(value.y),
    };
  }

  const tokens = value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const xToken = tokens[0] ?? "50%";
  const yToken = tokens[1] ?? (
    xToken === "top" || xToken === "bottom" ? xToken : "50%"
  );

  const parse = (
    token: string,
    axis: "x" | "y"
  ): number => {
    if (token.endsWith("%")) {
      const parsed = Number.parseFloat(token);
      return Number.isFinite(parsed) ? clamp(parsed / 100) : 0.5;
    }

    if (axis === "x") {
      if (token === "left") return 0;
      if (token === "right") return 1;
      if (token === "center") return 0.5;
    } else {
      if (token === "top") return 0;
      if (token === "bottom") return 1;
      if (token === "center") return 0.5;
    }

    return 0.5;
  };

  if (
    tokens.length === 1 &&
    (xToken === "top" || xToken === "bottom")
  ) {
    return { x: 0.5, y: parse(xToken, "y") };
  }

  return {
    x: parse(xToken, "x"),
    y: parse(yToken, "y"),
  };
}

export function resolveObjectFit(
  source: Size,
  destination: Size,
  fit: ObjectFitMode,
  position: ObjectPosition
): DrawRect {
  const sourceRatio = source.width / source.height;
  const destinationRatio = destination.width / destination.height;

  if (
    source.width <= 0 ||
    source.height <= 0 ||
    destination.width <= 0 ||
    destination.height <= 0
  ) {
    return {
      sx: 0,
      sy: 0,
      sw: 0,
      sh: 0,
      dx: 0,
      dy: 0,
      dw: 0,
      dh: 0,
    };
  }

  if (fit === "fill") {
    return {
      sx: 0,
      sy: 0,
      sw: source.width,
      sh: source.height,
      dx: 0,
      dy: 0,
      dw: destination.width,
      dh: destination.height,
    };
  }

  if (fit === "none") {
    const dx = (destination.width - source.width) * position.x;
    const dy = (destination.height - source.height) * position.y;

    return {
      sx: 0,
      sy: 0,
      sw: source.width,
      sh: source.height,
      dx,
      dy,
      dw: source.width,
      dh: source.height,
    };
  }

  const containScale = Math.min(
    destination.width / source.width,
    destination.height / source.height
  );

  const coverScale = Math.max(
    destination.width / source.width,
    destination.height / source.height
  );

  let scale: number;

  if (fit === "contain") {
    scale = containScale;
  } else if (fit === "scale-down") {
    scale = Math.min(1, containScale);
  } else {
    scale = coverScale;
  }

  if (fit === "cover") {
    const visibleSourceWidth = destination.width / scale;
    const visibleSourceHeight = destination.height / scale;

    return {
      sx: (source.width - visibleSourceWidth) * position.x,
      sy: (source.height - visibleSourceHeight) * position.y,
      sw: visibleSourceWidth,
      sh: visibleSourceHeight,
      dx: 0,
      dy: 0,
      dw: destination.width,
      dh: destination.height,
    };
  }

  const drawWidth = source.width * scale;
  const drawHeight = source.height * scale;

  return {
    sx: 0,
    sy: 0,
    sw: source.width,
    sh: source.height,
    dx: (destination.width - drawWidth) * position.x,
    dy: (destination.height - drawHeight) * position.y,
    dw: drawWidth,
    dh: drawHeight,
  };
}

export function sweepProjectionRange(
  size: Size,
  angleRadians: number
): { min: number; max: number } {
  const nx = Math.cos(angleRadians);
  const ny = Math.sin(angleRadians);
  const corners = [
    0,
    size.width * nx,
    size.height * ny,
    size.width * nx + size.height * ny,
  ];

  return {
    min: Math.min(...corners),
    max: Math.max(...corners),
  };
}

export function sweepAlphaAtPoint(
  point: Point,
  size: Size,
  progress: number,
  angleRadians: number,
  feather: number
): number {
  const nx = Math.cos(angleRadians);
  const ny = Math.sin(angleRadians);
  const range = sweepProjectionRange(size, angleRadians);
  const expandedMin = range.min - feather;
  const expandedMax = range.max + feather;
  const front = lerp(expandedMin, expandedMax, clamp(progress));
  const projection = point.x * nx + point.y * ny;

  return 1 - smoothstep(front - feather, front + feather, projection);
}

export function circleAlphaAtPoint(
  point: Point,
  center: Point,
  radius: number,
  feather: number,
  strength = 1
): number {
  const distance = Math.hypot(point.x - center.x, point.y - center.y);
  const inner = Math.max(0, radius - feather);
  const outer = radius + feather;

  return (
    (1 - smoothstep(inner, outer, distance)) *
    clamp(strength)
  );
}

export class DiagonalSweepMask implements RevealMask {
  readonly kind = "diagonal-sweep";
  active = true;
  angleRadians: number;
  feather: number;
  progress: number;

  constructor(options: SweepMaskOptions = {}) {
    this.angleRadians = options.angleRadians ?? Math.PI * 0.25;
    this.feather = Math.max(0, options.feather ?? 64);
    this.progress = clamp(options.progress ?? 0);
  }

  setProgress(progress: number): void {
    this.progress = clamp(progress);
    this.active = this.progress < 1;
  }

  update(): boolean {
    return false;
  }

  draw(
    context: CanvasRenderingContext2D,
    size: Size
  ): void {
    const nx = Math.cos(this.angleRadians);
    const ny = Math.sin(this.angleRadians);
    const range = sweepProjectionRange(size, this.angleRadians);
    const min = range.min - this.feather;
    const max = range.max + this.feather;
    const front = lerp(min, max, this.progress);

    const startX = nx * (front - this.feather);
    const startY = ny * (front - this.feather);
    const endX = nx * (front + this.feather);
    const endY = ny * (front + this.feather);

    const gradient = context.createLinearGradient(
      startX,
      startY,
      endX,
      endY
    );

    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    context.fillStyle = gradient;
    context.fillRect(0, 0, size.width, size.height);
  }

  reset(): void {
    this.progress = 0;
    this.active = true;
  }
}

export class PointerCircleMask implements RevealMask {
  readonly kind = "pointer-circle";
  active = false;

  radius: number;
  feather: number;
  smoothing: number;

  private target: Point = { x: 0, y: 0 };
  private current: Point = { x: 0, y: 0 };
  private targetStrength = 0;
  private currentStrength = 0;
  private initialized = false;

  constructor(options: PointerMaskOptions = {}) {
    this.radius = Math.max(1, options.radius ?? 150);
    this.feather = Math.max(0, options.feather ?? 48);
    this.smoothing = Math.max(0.1, options.smoothing ?? 14);
  }

  enter(point: Point): void {
    this.target = { ...point };

    if (!this.initialized) {
      this.current = { ...point };
      this.initialized = true;
    }

    this.targetStrength = 1;
    this.active = true;
  }

  move(point: Point): void {
    this.target = { ...point };

    if (!this.initialized) {
      this.current = { ...point };
      this.initialized = true;
    }

    this.targetStrength = 1;
    this.active = true;
  }

  leave(): void {
    this.targetStrength = 0;
    this.active = true;
  }

  update(deltaSeconds: number): boolean {
    const amount = 1 - Math.exp(-this.smoothing * deltaSeconds);

    this.current.x = lerp(this.current.x, this.target.x, amount);
    this.current.y = lerp(this.current.y, this.target.y, amount);
    this.currentStrength = lerp(
      this.currentStrength,
      this.targetStrength,
      amount
    );

    if (
      this.targetStrength === 0 &&
      this.currentStrength < 0.002
    ) {
      this.currentStrength = 0;
      this.active = false;
    }

    return this.active;
  }

  draw(
    context: CanvasRenderingContext2D
  ): void {
    if (this.currentStrength <= 0) return;

    const outerRadius = this.radius + this.feather;
    const innerRatio = clamp(
      (this.radius - this.feather) / outerRadius,
      0,
      0.999
    );

    const gradient = context.createRadialGradient(
      this.current.x,
      this.current.y,
      0,
      this.current.x,
      this.current.y,
      outerRadius
    );

    const alpha = clamp(this.currentStrength);
    gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
    gradient.addColorStop(
      innerRatio,
      `rgba(255,255,255,${alpha})`
    );
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    context.fillStyle = gradient;
    context.fillRect(
      this.current.x - outerRadius,
      this.current.y - outerRadius,
      outerRadius * 2,
      outerRadius * 2
    );
  }

  reset(): void {
    this.targetStrength = 0;
    this.currentStrength = 0;
    this.active = false;
    this.initialized = false;
  }
}

function createInternalCanvas(): HTMLCanvasElement {
  return document.createElement("canvas");
}

function get2DContext(
  canvas: HTMLCanvasElement,
  options?: CanvasRenderingContext2DSettings
): CanvasRenderingContext2D {
  const context = canvas.getContext("2d", options);

  if (!context) {
    throw new Error("Canvas 2D is unavailable.");
  }

  return context;
}

function normalizedCellAlpha(
  r: number,
  g: number,
  b: number,
  options: BackgroundSuppressionOptions | undefined
): number {
  if (!options || options.maxDarkLuminance === undefined) return 1;

  const value = luminance(r, g, b);
  const threshold = clamp(options.maxDarkLuminance);
  const feather = Math.max(0.0001, options.feather ?? 0.05);
  const greenDominance = g / Math.max(1, r + b);
  const preserveGreen = options.preserveGreenDominance;

  if (
    preserveGreen !== undefined &&
    greenDominance >= preserveGreen
  ) {
    return 1;
  }

  return smoothstep(
    threshold - feather,
    threshold + feather,
    value
  );
}

export class AsciiRevealEngine {
  readonly canvas: HTMLCanvasElement;

  private readonly context: CanvasRenderingContext2D;
  private readonly photoCanvas = createInternalCanvas();
  private readonly asciiCanvas = createInternalCanvas();
  private readonly maskCanvas = createInternalCanvas();
  private readonly clippedAsciiCanvas = createInternalCanvas();

  private readonly photoContext: CanvasRenderingContext2D;
  private readonly asciiContext: CanvasRenderingContext2D;
  private readonly maskContext: CanvasRenderingContext2D;
  private readonly clippedAsciiContext: CanvasRenderingContext2D;

  private options: Required<
    Pick<
      AsciiRevealEngineOptions,
      "fit" | "maxDevicePixelRatio" | "respectReducedMotion" | "autoResize"
    >
  > &
    Omit<
      AsciiRevealEngineOptions,
      "fit" | "maxDevicePixelRatio" | "respectReducedMotion" | "autoResize"
    >;

  private image: HTMLImageElement | ImageBitmap | null = null;
  private mask: RevealMask | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private frameId: number | null = null;
  private lastFrameTime = 0;
  private disposed = false;
  private ready = false;
  private dirty = true;
  private reducedMotion = false;

  private logicalSize: Size = { width: 0, height: 0 };
  private dpr = 1;

  private characterIndices = new Uint16Array();
  private cellAlphas = new Uint8Array();
  private luminances = new Uint8Array();
  private columns = 0;
  private rows = 0;

  constructor(
    canvas: HTMLCanvasElement,
    options: AsciiRevealEngineOptions = {}
  ) {
    this.canvas = canvas;
    this.context = get2DContext(canvas, { alpha: true });

    this.photoContext = get2DContext(this.photoCanvas, {
      alpha: true,
      willReadFrequently: true,
    });
    this.asciiContext = get2DContext(this.asciiCanvas, { alpha: true });
    this.maskContext = get2DContext(this.maskCanvas, { alpha: true });
    this.clippedAsciiContext = get2DContext(
      this.clippedAsciiCanvas,
      { alpha: true }
    );

    this.options = {
      fit: options.fit ?? "cover",
      position: options.position ?? "50% 50%",
      maxDevicePixelRatio: Math.max(
        1,
        options.maxDevicePixelRatio ?? 2
      ),
      respectReducedMotion: options.respectReducedMotion ?? true,
      autoResize: options.autoResize ?? true,
      ascii: options.ascii,
      clearColor: options.clearColor ?? null,
      onError: options.onError,
    };

    this.reducedMotion =
      this.options.respectReducedMotion &&
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

    if (this.options.autoResize && typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
    }
  }

  async setImage(
    source: string | HTMLImageElement | ImageBitmap
  ): Promise<void> {
    this.assertUsable();

    try {
      if (typeof source === "string") {
        this.image = await this.loadImage(source);
      } else if (source instanceof HTMLImageElement) {
        if (!source.complete || source.naturalWidth === 0) {
          await source.decode();
        }

        this.image = source;
      } else {
        this.image = source;
      }

      this.ready = true;
      this.resize(true);
    } catch (cause) {
      this.ready = false;
      const error = cause instanceof Error
        ? cause
        : new Error("Image loading failed.");

      this.options.onError?.(error);
      throw error;
    }
  }

  setMask(mask: RevealMask | null): void {
    this.mask?.dispose?.();
    this.mask = mask;
    this.mask?.resize?.(this.logicalSize);
    this.dirty = true;
    this.render();

    if (mask?.active) this.start();
  }

  getMask<T extends RevealMask = RevealMask>(): T | null {
    return this.mask as T | null;
  }

  getStats(): RenderStats {
    return {
      columns: this.columns,
      rows: this.rows,
      sampledCells: this.characterIndices.length,
      devicePixelRatio: this.dpr,
    };
  }

  clientToLocal(clientX: number, clientY: number): Point {
    const rect = this.canvas.getBoundingClientRect();

    return {
      x: rect.width > 0
        ? (clientX - rect.left) * (this.logicalSize.width / rect.width)
        : 0,
      y: rect.height > 0
        ? (clientY - rect.top) * (this.logicalSize.height / rect.height)
        : 0,
    };
  }

  start(): void {
    this.assertUsable();

    if (this.frameId !== null) return;

    this.lastFrameTime = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  update(deltaSeconds: number): void {
    this.assertUsable();

    const changed = this.mask?.update(
      Math.min(0.1, Math.max(0, deltaSeconds))
    ) ?? false;

    if (changed || this.mask?.active || this.dirty) {
      this.render();
    }
  }

  stop(): void {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  resize(force = false): void {
    this.assertUsable();

    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(
      this.options.maxDevicePixelRatio,
      Math.max(1, window.devicePixelRatio || 1)
    );

    if (
      !force &&
      width === this.logicalSize.width &&
      height === this.logicalSize.height &&
      dpr === this.dpr
    ) {
      return;
    }

    this.logicalSize = { width, height };
    this.dpr = dpr;

    for (const layer of [
      this.canvas,
      this.photoCanvas,
      this.asciiCanvas,
      this.maskCanvas,
      this.clippedAsciiCanvas,
    ]) {
      layer.width = Math.max(1, Math.round(width * dpr));
      layer.height = Math.max(1, Math.round(height * dpr));
    }

    for (const context of [
      this.context,
      this.photoContext,
      this.asciiContext,
      this.maskContext,
      this.clippedAsciiContext,
    ]) {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.imageSmoothingEnabled = true;
    }

    this.mask?.resize?.(this.logicalSize);

    if (this.ready && this.image) {
      this.rebuildCaches();
    }

    this.dirty = true;
    this.render();
  }

  render(): void {
    if (this.disposed || !this.ready || !this.image) return;

    const { width, height } = this.logicalSize;
    const ctx = this.context;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    if (this.options.clearColor) {
      ctx.fillStyle = this.options.clearColor;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(
      this.photoCanvas,
      0,
      0,
      this.photoCanvas.width,
      this.photoCanvas.height,
      0,
      0,
      width,
      height
    );

    if (this.mask) {
      this.drawMask();

      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(
        this.maskCanvas,
        0,
        0,
        this.maskCanvas.width,
        this.maskCanvas.height,
        0,
        0,
        width,
        height
      );

      this.buildClippedAscii();

      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(
        this.clippedAsciiCanvas,
        0,
        0,
        this.clippedAsciiCanvas.width,
        this.clippedAsciiCanvas.height,
        0,
        0,
        width,
        height
      );
    }

    ctx.restore();
    this.dirty = false;
  }

  dispose(): void {
    if (this.disposed) return;

    this.stop();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.mask?.dispose?.();
    this.mask = null;
    this.image = null;
    this.characterIndices = new Uint16Array();
    this.cellAlphas = new Uint8Array();
    this.luminances = new Uint8Array();
    this.ready = false;
    this.disposed = true;

    for (const layer of [
      this.canvas,
      this.photoCanvas,
      this.asciiCanvas,
      this.maskCanvas,
      this.clippedAsciiCanvas,
    ]) {
      layer.width = 1;
      layer.height = 1;
    }
  }

  private readonly tick = (time: number): void => {
    this.frameId = null;

    if (this.disposed) return;

    const deltaSeconds = Math.min(
      0.1,
      Math.max(0, (time - this.lastFrameTime) / 1000)
    );

    this.lastFrameTime = time;
    this.update(deltaSeconds);

    if (this.mask?.active || this.dirty) {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private async loadImage(url: string): Promise<HTMLImageElement> {
    const image = new Image();
    image.decoding = "async";

    // Cross-origin pixels can only be read if the image server permits CORS.
    if (!url.startsWith("data:") && !url.startsWith("blob:")) {
      image.crossOrigin = "anonymous";
    }

    image.src = url;
    await image.decode();

    if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
      throw new Error(`Image decoded without dimensions: ${url}`);
    }

    return image;
  }

  private rebuildCaches(): void {
    if (!this.image) return;

    this.drawPhotoLayer();
    this.sampleAsciiCells();
    this.drawAsciiLayer();
  }

  private drawPhotoLayer(): void {
    if (!this.image) return;

    const { width, height } = this.logicalSize;
    const imageSize = this.getImageSize(this.image);
    const position = parseObjectPosition(this.options.position);
    const rect = resolveObjectFit(
      imageSize,
      this.logicalSize,
      this.options.fit,
      position
    );

    const ctx = this.photoContext;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.drawImage(
      this.image,
      rect.sx,
      rect.sy,
      rect.sw,
      rect.sh,
      rect.dx,
      rect.dy,
      rect.dw,
      rect.dh
    );

    ctx.restore();
  }

  private sampleAsciiCells(): void {
    const ascii = this.options.ascii ?? {};
    const cellSize = Math.max(4, ascii.cellSize ?? 10);
    const characters = ascii.characters?.length
      ? ascii.characters
      : DEFAULT_ASCII;

    const { width, height } = this.logicalSize;
    this.columns = Math.ceil(width / cellSize);
    this.rows = Math.ceil(height / cellSize);

    const count = this.columns * this.rows;
    this.characterIndices = new Uint16Array(count);
    this.cellAlphas = new Uint8Array(count);
    this.luminances = new Uint8Array(count);

    const pixelData = this.photoContext.getImageData(
      0,
      0,
      this.photoCanvas.width,
      this.photoCanvas.height
    ).data;

    for (let row = 0; row < this.rows; row += 1) {
      for (let column = 0; column < this.columns; column += 1) {
        const index = row * this.columns + column;
        const cssX = Math.min(
          width - 1,
          Math.floor(column * cellSize + cellSize * 0.5)
        );
        const cssY = Math.min(
          height - 1,
          Math.floor(row * cellSize + cellSize * 0.5)
        );
        const deviceX = Math.min(
          this.photoCanvas.width - 1,
          Math.floor(cssX * this.dpr)
        );
        const deviceY = Math.min(
          this.photoCanvas.height - 1,
          Math.floor(cssY * this.dpr)
        );
        const pixelIndex =
          (deviceY * this.photoCanvas.width + deviceX) * 4;

        const r = pixelData[pixelIndex];
        const g = pixelData[pixelIndex + 1];
        const b = pixelData[pixelIndex + 2];
        const sourceAlpha = pixelData[pixelIndex + 3] / 255;
        const light = luminance(r, g, b);
        const suppression = normalizedCellAlpha(
          r,
          g,
          b,
          ascii.backgroundSuppression
        );

        this.characterIndices[index] = densityIndex(
          light,
          characters.length,
          ascii.invertDensity ?? false
        );

        this.luminances[index] = Math.round(light * 255);
        this.cellAlphas[index] = Math.round(
          clamp(sourceAlpha * suppression) * 255
        );
      }
    }
  }

  private drawAsciiLayer(): void {
    const ascii = this.options.ascii ?? {};
    const characters = ascii.characters?.length
      ? ascii.characters
      : DEFAULT_ASCII;
    const cellSize = Math.max(4, ascii.cellSize ?? 10);
    const minAlpha = clamp(ascii.minAlpha ?? 0.2);
    const maxAlpha = clamp(ascii.maxAlpha ?? 1);

    const { width, height } = this.logicalSize;
    const ctx = this.asciiContext;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${ascii.fontWeight ?? 500} ${cellSize}px ${
      ascii.fontFamily ?? "ui-monospace, SFMono-Regular, Menlo, monospace"
    }`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ascii.foreground ?? "#b7ff68";

    for (let row = 0; row < this.rows; row += 1) {
      for (let column = 0; column < this.columns; column += 1) {
        const index = row * this.columns + column;
        const suppressionAlpha = this.cellAlphas[index] / 255;

        if (suppressionAlpha <= 0.002) continue;

        const light = this.luminances[index] / 255;
        const tonalAlpha = lerp(minAlpha, maxAlpha, 1 - light);
        ctx.globalAlpha = suppressionAlpha * tonalAlpha;

        const character = characters[this.characterIndices[index]] ?? " ";
        ctx.fillText(
          character,
          column * cellSize + cellSize * 0.5,
          row * cellSize + cellSize * 0.5
        );
      }
    }

    ctx.restore();
  }

  private drawMask(): void {
    if (!this.mask) return;

    const { width, height } = this.logicalSize;
    const ctx = this.maskContext;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    if (this.reducedMotion && this.mask.kind === "diagonal-sweep") {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, width, height);
    } else {
      this.mask.draw(ctx, this.logicalSize, this.dpr);
    }

    ctx.restore();
  }

  private buildClippedAscii(): void {
    const { width, height } = this.logicalSize;
    const ctx = this.clippedAsciiContext;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    ctx.drawImage(
      this.asciiCanvas,
      0,
      0,
      this.asciiCanvas.width,
      this.asciiCanvas.height,
      0,
      0,
      width,
      height
    );

    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(
      this.maskCanvas,
      0,
      0,
      this.maskCanvas.width,
      this.maskCanvas.height,
      0,
      0,
      width,
      height
    );

    ctx.restore();
  }

  private getImageSize(
    image: HTMLImageElement | ImageBitmap
  ): Size {
    if (image instanceof HTMLImageElement) {
      return {
        width: image.naturalWidth,
        height: image.naturalHeight,
      };
    }

    return {
      width: image.width,
      height: image.height,
    };
  }

  private assertUsable(): void {
    if (this.disposed) {
      throw new Error("AsciiRevealEngine has been disposed.");
    }
  }
}
```

### 3.2 Important implementation note

`getImageData()` above reads the full DPR-scaled photo layer during cache creation. It never runs on ordinary animation frames, but a large retina canvas can still make cache rebuilding expensive.

A production refinement is to add a fourth low-resolution sampling canvas with one pixel per ASCII cell. Draw the photo into that canvas using the same crop geometry, then read only `columns × rows` pixels. That reduces resize-time memory and readback cost substantially.

The following method can replace `sampleAsciiCells()` when this optimization is wanted:

```typescript
private sampleAsciiCellsLowResolution(): void {
  const ascii = this.options.ascii ?? {};
  const cellSize = Math.max(4, ascii.cellSize ?? 10);
  const characters = ascii.characters?.length
    ? ascii.characters
    : DEFAULT_ASCII;
  const { width, height } = this.logicalSize;

  this.columns = Math.ceil(width / cellSize);
  this.rows = Math.ceil(height / cellSize);

  const samplingCanvas = document.createElement("canvas");
  samplingCanvas.width = this.columns;
  samplingCanvas.height = this.rows;

  const samplingContext = get2DContext(samplingCanvas, {
    alpha: true,
    willReadFrequently: true,
  });

  samplingContext.drawImage(
    this.photoCanvas,
    0,
    0,
    this.photoCanvas.width,
    this.photoCanvas.height,
    0,
    0,
    this.columns,
    this.rows
  );

  const pixels = samplingContext.getImageData(
    0,
    0,
    this.columns,
    this.rows
  ).data;

  const count = this.columns * this.rows;
  this.characterIndices = new Uint16Array(count);
  this.cellAlphas = new Uint8Array(count);
  this.luminances = new Uint8Array(count);

  for (let index = 0; index < count; index += 1) {
    const pixelIndex = index * 4;
    const r = pixels[pixelIndex];
    const g = pixels[pixelIndex + 1];
    const b = pixels[pixelIndex + 2];
    const sourceAlpha = pixels[pixelIndex + 3] / 255;
    const light = luminance(r, g, b);
    const suppression = normalizedCellAlpha(
      r,
      g,
      b,
      ascii.backgroundSuppression
    );

    this.characterIndices[index] = densityIndex(
      light,
      characters.length,
      ascii.invertDensity ?? false
    );
    this.luminances[index] = Math.round(light * 255);
    this.cellAlphas[index] = Math.round(
      clamp(sourceAlpha * suppression) * 255
    );
  }
}
```

This optimized variant performs bilinear area-like resampling rather than sampling the exact centre pixel. It usually produces more stable glyph density and fewer single-pixel fluctuations.

## 4. React and GSAP Integration

### 4.1 Client component

This component keeps animation data outside React state. Pointer events update the mask object directly.

```typescript
"use client";

import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import {
  AsciiRevealEngine,
  DiagonalSweepMask,
  PointerCircleMask,
} from "./ascii-reveal-engine";

interface AsciiPortraitProps {
  src: string;
  alt: string;
  className?: string;
}

export function AsciiPortrait({
  src,
  alt,
  className,
}: AsciiPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackImageRef = useRef<HTMLImageElement>(null);
  const engineRef = useRef<AsciiRevealEngine | null>(null);
  const pointerMaskRef = useRef<PointerCircleMask | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fallbackImage = fallbackImageRef.current;

    if (!canvas || !fallbackImage) return;

    let cancelled = false;
    let introTimeline: gsap.core.Timeline | null = null;

    const engine = new AsciiRevealEngine(canvas, {
      fit: "cover",
      position: "50% 35%",
      maxDevicePixelRatio: 2,
      autoResize: true,
      respectReducedMotion: true,
      ascii: {
        characters: " .,:;irsXA253hMHGS#9B&@",
        cellSize: 10,
        foreground: "#adff63",
        fontFamily:
          "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        fontWeight: 600,
        minAlpha: 0.18,
        maxAlpha: 0.95,
        backgroundSuppression: {
          maxDarkLuminance: 0.055,
          feather: 0.025,
          preserveGreenDominance: 0.82,
        },
      },
      onError(error) {
        console.error("ASCII portrait initialization failed.", error);
      },
    });

    engineRef.current = engine;

    async function initialize(): Promise<void> {
      try {
        await engine.setImage(fallbackImage);

        if (cancelled) return;

        canvas.dataset.ready = "true";
        fallbackImage.dataset.canvasReady = "true";

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reducedMotion) {
          const pointerMask = new PointerCircleMask({
            radius: 145,
            feather: 50,
            smoothing: 18,
          });

          pointerMaskRef.current = pointerMask;
          engine.setMask(pointerMask);
          engine.render();
          return;
        }

        const sweep = new DiagonalSweepMask({
          angleRadians: Math.PI * 0.22,
          feather: 80,
          progress: 0,
        });

        engine.setMask(sweep);

        const driver = { progress: 0 };

        introTimeline = gsap.timeline({
          defaults: { overwrite: true },
          onComplete() {
            const pointerMask = new PointerCircleMask({
              radius: 145,
              feather: 50,
              smoothing: 18,
            });

            pointerMaskRef.current = pointerMask;
            engine.setMask(pointerMask);
            engine.render();
          },
        });

        introTimeline.to(driver, {
          progress: 1,
          duration: 1.55,
          ease: "power3.inOut",
          onUpdate() {
            sweep.setProgress(driver.progress);
            engine.render();
          },
        });

        // Optional return to the original photograph before pointer mode.
        introTimeline.to(driver, {
          progress: 0,
          duration: 0.72,
          delay: 0.16,
          ease: "power2.inOut",
          onUpdate() {
            sweep.setProgress(driver.progress);
            engine.render();
          },
        });
      } catch {
        canvas.removeAttribute("data-ready");
        fallbackImage.removeAttribute("data-canvas-ready");
      }
    }

    void initialize();

    return () => {
      cancelled = true;
      introTimeline?.kill();
      pointerMaskRef.current = null;
      engineRef.current = null;
      engine.dispose();
    };
  }, [src]);

  function handlePointerEnter(
    event: ReactPointerEvent<HTMLCanvasElement>
  ): void {
    const engine = engineRef.current;
    const mask = pointerMaskRef.current;

    if (!engine || !mask) return;

    mask.enter(engine.clientToLocal(event.clientX, event.clientY));
    engine.start();
  }

  function handlePointerMove(
    event: ReactPointerEvent<HTMLCanvasElement>
  ): void {
    const engine = engineRef.current;
    const mask = pointerMaskRef.current;

    if (!engine || !mask) return;

    mask.move(engine.clientToLocal(event.clientX, event.clientY));
    engine.start();
  }

  function handlePointerLeave(): void {
    const engine = engineRef.current;
    const mask = pointerMaskRef.current;

    if (!engine || !mask) return;

    mask.leave();
    engine.start();
  }

  return (
    <figure className={className}>
      <img
        ref={fallbackImageRef}
        src={src}
        alt={alt}
        decoding="async"
        draggable={false}
        className="asciiPortraitFallback"
      />

      <canvas
        ref={canvasRef}
        className="asciiPortraitCanvas"
        aria-hidden="true"
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      />
    </figure>
  );
}
```

### 4.2 CSS

```css
.asciiPortrait {
  position: relative;
  overflow: hidden;
  margin: 0;
  background: #050705;
  isolation: isolate;
}

.asciiPortraitFallback,
.asciiPortraitCanvas {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 35%;
}

.asciiPortraitCanvas {
  position: absolute;
  inset: 0;
  z-index: 2;
  opacity: 0;
  transition: opacity 120ms linear;
  touch-action: pan-y;
}

.asciiPortraitCanvas[data-ready="true"] {
  opacity: 1;
}

.asciiPortraitFallback[data-canvas-ready="true"] {
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .asciiPortraitCanvas {
    transition: none;
  }
}
```

`visibility: hidden` keeps the fallback image’s layout contribution. The canvas is `aria-hidden`, while the image retains the accessible description.

If hiding the `<img>` causes browser-specific accessibility concerns in the target project, use a visually hidden semantic image or give the `<figure>` an explicit accessible name after checking the project’s accessibility conventions.

### 4.3 GSAP integration contract

GSAP should animate plain driver objects and call engine or mask methods from `onUpdate`. GSAP must not mutate React state on every frame.

```typescript
const sweep = new DiagonalSweepMask({
  angleRadians: Math.PI / 4,
  feather: 72,
});

engine.setMask(sweep);

const driver = { progress: 0 };

const tween = gsap.to(driver, {
  progress: 1,
  duration: 1.4,
  ease: "power3.inOut",
  onUpdate: () => {
    sweep.setProgress(driver.progress);
    engine.render();
  },
});
```

The engine’s own `requestAnimationFrame` loop is primarily useful for pointer smoothing and leave decay. During a GSAP-controlled sweep, calling `render()` from `onUpdate` avoids competing frame loops.

## 5. Background Artifact Strategy

A portrait with a baked-in dark background does not contain subject transparency. Luminance sampling therefore cannot know whether a dark pixel belongs to hair, clothing, shadowed skin, or background.

An automatic “subject mask” inferred from darkness or green lighting would be unreliable. It could:

- Remove dark facial or clothing detail.
- Include green-lit background spill.
- Flicker when resized because cell samples change.
- Produce unstable edges around hair.
- Fail on another photograph with different grading.

The implementation instead offers conservative, explicitly configured suppression:

1. Cells below a low luminance threshold fade out.
2. The threshold has a feather, avoiding a hard contour.
3. Dark cells with strong green-channel dominance can be preserved.
4. The feature can be disabled entirely.
5. It is treated as visual cleanup, not segmentation.

Recommended starting values for a dark, green-lit portrait are:

| Option | Starting value | Effect |
|---|---:|---|
| `maxDarkLuminance` | `0.04` to `0.07` | Removes near-black cells |
| `feather` | `0.02` to `0.04` | Softens suppression |
| `preserveGreenDominance` | `0.75` to `0.95` | Retains strong green rim light |

These values must be tuned against the actual asset.

For accurate isolation, use a deliberately authored alpha mask, transparent cutout, depth matte, or segmentation result prepared by the design team. The engine should accept such a matte as a future optional input rather than pretending a luminance threshold is a subject detector.

## 6. Unit Test Examples

Examples use Vitest. The mathematical functions do not require a DOM.

```typescript
import { describe, expect, it } from "vitest";
import {
  circleAlphaAtPoint,
  densityIndex,
  luminance,
  parseObjectPosition,
  resolveObjectFit,
  smoothstep,
  sweepAlphaAtPoint,
} from "./ascii-reveal-engine";

describe("luminance", () => {
  it("returns zero for black", () => {
    expect(luminance(0, 0, 0)).toBe(0);
  });

  it("returns approximately one for white", () => {
    expect(luminance(255, 255, 255)).toBeCloseTo(1, 6);
  });

  it("weights green more heavily than red and blue", () => {
    expect(luminance(0, 255, 0)).toBeGreaterThan(
      luminance(255, 0, 0)
    );
    expect(luminance(255, 0, 0)).toBeGreaterThan(
      luminance(0, 0, 255)
    );
  });
});

describe("densityIndex", () => {
  it("maps dark pixels to dense characters by default", () => {
    expect(densityIndex(0, 10)).toBe(9);
    expect(densityIndex(1, 10)).toBe(0);
  });

  it("supports inverted density", () => {
    expect(densityIndex(0, 10, true)).toBe(0);
    expect(densityIndex(1, 10, true)).toBe(9);
  });

  it("clamps invalid luminance ranges", () => {
    expect(densityIndex(-5, 4)).toBe(3);
    expect(densityIndex(5, 4)).toBe(0);
  });
});

describe("parseObjectPosition", () => {
  it("parses keyword pairs", () => {
    expect(parseObjectPosition("left top")).toEqual({
      x: 0,
      y: 0,
    });
    expect(parseObjectPosition("right bottom")).toEqual({
      x: 1,
      y: 1,
    });
  });

  it("parses percentages", () => {
    expect(parseObjectPosition("25% 75%")).toEqual({
      x: 0.25,
      y: 0.75,
    });
  });

  it("handles a vertical single keyword", () => {
    expect(parseObjectPosition("top")).toEqual({
      x: 0.5,
      y: 0,
    });
  });
});

describe("resolveObjectFit", () => {
  it("centre-crops a landscape source into a square with cover", () => {
    const rect = resolveObjectFit(
      { width: 2000, height: 1000 },
      { width: 500, height: 500 },
      "cover",
      { x: 0.5, y: 0.5 }
    );

    expect(rect.sx).toBe(500);
    expect(rect.sy).toBe(0);
    expect(rect.sw).toBe(1000);
    expect(rect.sh).toBe(1000);
    expect(rect.dw).toBe(500);
    expect(rect.dh).toBe(500);
  });

  it("letterboxes with contain", () => {
    const rect = resolveObjectFit(
      { width: 2000, height: 1000 },
      { width: 500, height: 500 },
      "contain",
      { x: 0.5, y: 0.5 }
    );

    expect(rect.dx).toBe(0);
    expect(rect.dy).toBe(125);
    expect(rect.dw).toBe(500);
    expect(rect.dh).toBe(250);
  });

  it("honours cover object position", () => {
    const left = resolveObjectFit(
      { width: 2000, height: 1000 },
      { width: 500, height: 500 },
      "cover",
      { x: 0, y: 0.5 }
    );

    const right = resolveObjectFit(
      { width: 2000, height: 1000 },
      { width: 500, height: 500 },
      "cover",
      { x: 1, y: 0.5 }
    );

    expect(left.sx).toBe(0);
    expect(right.sx).toBe(1000);
  });
});

describe("smoothstep", () => {
  it("returns bounded values", () => {
    expect(smoothstep(10, 20, 0)).toBe(0);
    expect(smoothstep(10, 20, 30)).toBe(1);
    expect(smoothstep(10, 20, 15)).toBeCloseTo(0.5);
  });
});

describe("circleAlphaAtPoint", () => {
  it("is opaque at the centre", () => {
    expect(
      circleAlphaAtPoint(
        { x: 50, y: 50 },
        { x: 50, y: 50 },
        100,
        20
      )
    ).toBe(1);
  });

  it("is transparent beyond the feathered radius", () => {
    expect(
      circleAlphaAtPoint(
        { x: 171, y: 50 },
        { x: 50, y: 50 },
        100,
        20
      )
    ).toBe(0);
  });

  it("scales by reveal strength", () => {
    expect(
      circleAlphaAtPoint(
        { x: 50, y: 50 },
        { x: 50, y: 50 },
        100,
        20,
        0.4
      )
    ).toBeCloseTo(0.4);
  });
});

describe("sweepAlphaAtPoint", () => {
  const size = { width: 100, height: 100 };

  it("reveals nothing at zero progress away from the leading feather", () => {
    const alpha = sweepAlphaAtPoint(
      { x: 100, y: 100 },
      size,
      0,
      Math.PI / 4,
      10
    );

    expect(alpha).toBe(0);
  });

  it("reveals the full frame at complete progress", () => {
    const alpha = sweepAlphaAtPoint(
      { x: 0, y: 0 },
      size,
      1,
      Math.PI / 4,
      10
    );

    expect(alpha).toBe(1);
  });

  it("creates a diagonal rather than axis-aligned boundary", () => {
    const first = sweepAlphaAtPoint(
      { x: 80, y: 10 },
      size,
      0.5,
      Math.PI / 4,
      10
    );

    const second = sweepAlphaAtPoint(
      { x: 10, y: 80 },
      size,
      0.5,
      Math.PI / 4,
      10
    );

    expect(first).toBeCloseTo(second, 6);
  });
});
```

### 6.1 Browser-level tests

Pure tests should be supplemented with browser tests because JSDOM does not implement Canvas 2D accurately.

Recommended Playwright checks:

1. Load a fixed local image.
2. Force DPR 1 and a known viewport.
3. Set sweep progress to `0`, `0.5`, and `1`.
4. Capture screenshots and compare against approved snapshots.
5. Move the pointer to known coordinates.
6. Verify the centre differs from the original photograph.
7. Verify pixels outside the pointer radius remain unchanged.
8. Trigger pointer leave and wait until the mask becomes inactive.
9. Resize the viewport and repeat alignment checks.
10. Emulate reduced motion and confirm the intro does not animate.

## 7. Performance Considerations

### 7.1 Work avoided on animation frames

Normal frames do not:

- Call `getImageData()`.
- Recalculate object-fit geometry.
- Rebuild the glyph grid.
- Update React state.
- Decode the source image.
- Measure character widths.
- Allocate per-cell objects.

Normal frames do:

- Clear and redraw the mask.
- Copy the photograph layer.
- Perform two or three canvas composites.
- Update a small number of mask values.

### 7.2 Recommended limits

| Setting | Recommendation | Trade-off |
|---|---:|---|
| DPR cap | `2` | Lower memory use than uncapped retina rendering |
| Cell size | `8–14 CSS px` | Smaller cells increase draw calls |
| Pointer radius | `120–180 CSS px` | Larger regions increase visible ASCII but not cell sampling |
| Pointer feather | `35–65 CSS px` | Wider feather is softer but visually less precise |
| Resize debounce | One animation frame | Avoids repeated cache rebuilds during layout churn |
| Maximum canvas dimension | About `4096 device px` | Prevents excessive mobile GPU memory use |

A 1,000 × 1,400 CSS-pixel canvas at DPR 2 contains 5.6 million device pixels. Four RGBA internal canvases can consume roughly 90 MB before browser overhead. The exact allocation is implementation-dependent.

For large full-screen portraits:

- Cap DPR at 1.5 on mobile.
- Use the low-resolution sampling canvas.
- Consider rendering photo and ASCII layers at DPR 1.5.
- Avoid keeping additional temporary full-size canvases.
- Reuse the clipped ASCII canvas rather than creating one per frame.
- Pause rendering as soon as the pointer fade reaches zero.
- Use `IntersectionObserver` in the React integration to stop work off-screen.

### 7.3 Potential compositing optimization

The current implementation composites the full frame for clarity and predictable output. A pointer mask can be optimized to a dirty rectangle:

```text
x = pointerX - radius - feather
y = pointerY - radius - feather
width = 2 × (radius + feather)
height = 2 × (radius + feather)
```

The previous pointer rectangle must also be restored from the photo cache. This reduces fill rate but increases state complexity, especially while smoothing between old and new positions. It is worth adding only after profiling shows full-frame compositing is a bottleneck.

### 7.4 Font stability

The ASCII layer must be rebuilt after a custom web font loads. The simplest production choices are:

- Use a system monospace stack.
- Wait for `document.fonts.ready` before initialization.
- Observe the relevant font loading promise and call `resize(true)` afterward.

Do not assume glyph widths are identical across all monospace fonts. The grid uses cell centres, so minor width differences do not affect image alignment, but they affect visual density.

### 7.5 Image security

Canvas pixel reads fail when a cross-origin image lacks an appropriate CORS response. For static export:

- Prefer local files under the public asset directory.
- Ensure remote image servers send a compatible `Access-Control-Allow-Origin` header.
- Do not sample third-party images with unknown CORS policy.
- Catch `SecurityError` and preserve the fallback image.

## 8. Graceful Failure Behaviour

The recommended failure order is:

1. Render the normal `<img>` immediately.
2. Initialize the engine after hydration.
3. Decode the image.
4. Build the photo and ASCII caches.
5. Render one valid frame.
6. Mark the canvas ready.
7. Hide the visual fallback image.

If any step fails:

- Keep the original image visible.
- Do not hide semantic content.
- Stop pending animation.
- Report the error through `onError`.
- Avoid retry loops unless the failure was caused by a recoverable resize or delayed font.

Canvas support, image decoding, CORS, memory pressure, and context creation can all fail independently.

## 9. Reduced-Motion Behaviour

Reduced motion should disable the automatic moving sweep. Two valid fallbacks are:

- Show the normal photograph and retain a static pointer reveal.
- Show a fully revealed ASCII frame without animation.

The React example chooses the first option because it preserves the original portrait and avoids unexpected motion. Pointer smoothing still creates movement, however. If the project interprets reduced motion strictly, set pointer smoothing to a very high value for immediate movement and make pointer leave immediate.

A strict implementation could expose:

```typescript
pointerMask.setImmediatePosition(point);
pointerMask.setStrength(0 | 1);
```

and render only in response to pointer events.

## 10. Known Limitations

1. **No real subject segmentation.** Dark-background suppression is heuristic cleanup, not a reliable portrait mask.

2. **Canvas text differs by browser and operating system.** Glyph rasterization, hinting, and baseline details can produce small visual differences.

3. **CORS is mandatory for remote pixel sampling.** A photograph may display in an `<img>` while still being unreadable by Canvas.

4. **Object-position parsing is intentionally limited.** It supports common keyword and percentage forms, not the full CSS grammar such as four-value edge offsets or pixel positions.

5. **`scale-down` follows the practical image-box behaviour but should be checked against the target layout.** Complex CSS sizing constraints are outside the engine.

6. **Canvas context loss is not explicitly restored.** Production integration may listen for context-loss events where supported and rebuild caches.

7. **Large DPR canvases consume substantial memory.** DPR must be capped for mobile devices and very large portraits.

8. **The example creates temporary clipped content for the complete frame.** Dirty-rectangle rendering may be required on low-power devices.

9. **CSS filters and transforms applied to the original image are not automatically reproduced.** Apply colour grading inside the Canvas pipeline or ensure the source asset already contains the intended grade.

10. **The implementation has not been tested against the target repository.** Import paths, CSS modules, linting rules, Next.js image policy, Content Security Policy, React boundaries, and GSAP registration must be inspected during integration.

## 11. Integration Checklist

| Step | Owner | Verification |
|---|---|---|
| Place engine in a client-safe module | Coding agent | Module is never evaluated during server rendering |
| Confirm portrait source and CORS | Coding agent | `getImageData()` succeeds |
| Match CSS object-fit and position | Designer + coding agent | Canvas crop matches approved portrait |
| Tune cell size and character ramp | Designer | Face remains legible |
| Tune dark-background suppression | Designer | Background noise reduced without losing hair/clothing |
| Verify intro timeline | Motion designer | Sweep direction and duration match the site |
| Test pointer and pen input | QA | Reveal follows local coordinates |
| Test pointer leave | QA | Reveal fades fully and animation loop stops |
| Test responsive resize | QA | No crop drift or stale ASCII |
| Test DPR 1, 1.5, and 2 | QA | Stable sharpness and memory |
| Test reduced motion | QA | No automatic sweep |
| Test image failure | QA | Fallback remains visible |
| Test static export build | Coding agent | No browser globals execute server-side |
| Run Playwright screenshots | QA | Compositing matches baselines |
| Profile mobile device | Coding agent | Frame time and memory are acceptable |

## 12. Next Steps

1. Put the engine in a standalone client-side TypeScript module.
2. Replace the initial full-resolution sampling method with the low-resolution sampling variant.
3. Integrate one portrait through the React component while keeping the normal image as fallback.
4. Confirm the exact `object-fit` and `object-position` values from the design.
5. Tune the character ramp, cell size, colour, sweep angle, radius, and feathers against the real portrait.
6. Add Vitest tests for all pure functions.
7. Add Playwright screenshot tests for sweep, pointer, resize, and reduced-motion states.
8. Profile on the slowest supported mobile device before adding dirty-rectangle complexity.
9. If background isolation remains inadequate, request an authored alpha matte rather than expanding the luminance heuristic into an unreliable subject detector.