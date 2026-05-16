// ONNX Runtime Web wrapper: dynamic-imports the package on first use so
// the SSR bundle stays clean, pins WASM files to jsdelivr (same version
// as onnxruntime-web in package.json so the WASM and the JS agree).

import type * as Ort from "onnxruntime-web";

const ORT_VERSION = "1.26.0";

let ortModule: typeof Ort | null = null;
let session: Ort.InferenceSession | null = null;
let loading: Promise<void> | null = null;

export async function loadModel(): Promise<void> {
  if (session) return;
  if (loading) return loading;

  loading = (async () => {
    ortModule = await import("onnxruntime-web");
    ortModule.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;

    session = await ortModule.InferenceSession.create("/sketch_cnn.onnx", {
      executionProviders: ["wasm"],
      graphOptimizationLevel: "all",
    });
  })();

  return loading;
}

export async function predict(input: Float32Array): Promise<Float32Array> {
  if (!session || !ortModule) {
    throw new Error("Model not loaded — call loadModel() first");
  }
  const tensor = new ortModule.Tensor("float32", input, [1, 1, 28, 28]);
  const results = await session.run({ input: tensor });
  return results.output.data as Float32Array;
}

/**
 * Convert a canvas drawing into the (1, 1, 28, 28) float32 input that
 * matches QuickDraw's preprocessing: stroke=1.0, background=0.0,
 * tightly cropped around the drawing with a small margin so the
 * sketch is centered and scaled the way the training data was.
 *
 * Uses min-pooling instead of bilinear downsampling — for each output
 * cell we take the DARKEST pixel in the corresponding source region.
 * This preserves thin strokes that bilinear scaling would wash out
 * into pale grey, which is the difference between a recognisable
 * sketch and a smudge when the canvas is big relative to brush width.
 */
export function preprocess(canvas: HTMLCanvasElement): Float32Array {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Float32Array(28 * 28);

  const src = ctx.getImageData(0, 0, W, H);
  const data = src.data;

  // Bounding box of non-near-white pixels
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (data[i] < 240 || data[i + 1] < 240 || data[i + 2] < 240) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const out = new Float32Array(28 * 28);
  if (maxX < 0) return out; // nothing drawn

  // Square crop with ~15% padding, centered on the drawing
  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const side = Math.max(boxW, boxH);
  const padding = Math.max(2, Math.floor(side * 0.15));
  const finalSide = side + padding * 2;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cropX = cx - finalSide / 2;
  const cropY = cy - finalSide / 2;

  // Min-pool downsample: for each 28×28 cell, scan its source region
  // and remember the darkest pixel. Out-of-canvas pixels count as
  // pure white (gray=255), matching the white-background assumption.
  const cellSize = finalSide / 28;
  for (let cyOut = 0; cyOut < 28; cyOut++) {
    const sy0 = Math.floor(cropY + cyOut * cellSize);
    const sy1 = Math.ceil(cropY + (cyOut + 1) * cellSize);
    for (let cxOut = 0; cxOut < 28; cxOut++) {
      const sx0 = Math.floor(cropX + cxOut * cellSize);
      const sx1 = Math.ceil(cropX + (cxOut + 1) * cellSize);

      let minGray = 255;
      for (let py = sy0; py < sy1; py++) {
        if (py < 0 || py >= H) continue;
        const rowStart = py * W;
        for (let px = sx0; px < sx1; px++) {
          if (px < 0 || px >= W) continue;
          const i = (rowStart + px) * 4;
          const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
          if (gray < minGray) minGray = gray;
        }
      }
      // Invert: white → 0.0, black → 1.0
      out[cyOut * 28 + cxOut] = (255 - minGray) / 255;
    }
  }
  return out;
}
