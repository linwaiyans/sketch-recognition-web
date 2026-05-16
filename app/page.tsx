"use client";

import { useEffect, useState } from "react";
import SketchCanvas from "@/components/SketchCanvas";
import PredictionBars from "@/components/PredictionBars";
import DrawingPrompt from "@/components/DrawingPrompt";
import { Scribble, Star, Sparkle, Squiggle } from "@/components/Doodles";
import { CATEGORIES } from "@/lib/categories";
import { loadModel, predict, preprocess } from "@/lib/inference";

type Status = "loading" | "ready" | "error";

export default function Home() {
  const [predictions, setPredictions] = useState<Float32Array | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [clearSignal, setClearSignal] = useState(0);

  useEffect(() => {
    loadModel()
      .then(() => setStatus("ready"))
      .catch((err) => {
        console.error("Model load failed:", err);
        setStatus("error");
      });
  }, []);

  const handleDraw = async (canvas: HTMLCanvasElement) => {
    if (status !== "ready") return;
    const input = preprocess(canvas);

    let nonZero = false;
    for (let i = 0; i < input.length; i++) {
      if (input[i] > 0) {
        nonZero = true;
        break;
      }
    }
    if (!nonZero) {
      setPredictions(null);
      return;
    }

    try {
      const logits = await predict(input);
      setPredictions(logits);
    } catch (e) {
      console.error("Prediction failed:", e);
    }
  };

  const handleClear = () => {
    setClearSignal((s) => s + 1);
    setPredictions(null);
  };

  const topPrediction = (() => {
    if (!predictions) return null;
    let maxIdx = 0;
    let maxVal = predictions[0];
    for (let i = 1; i < predictions.length; i++) {
      if (predictions[i] > maxVal) {
        maxVal = predictions[i];
        maxIdx = i;
      }
    }
    return CATEGORIES[maxIdx];
  })();

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <header className="mb-10 sm:mb-12 text-center relative">
          {/* Decorative doodles */}
          <Star
            size={32}
            className="absolute -top-2 left-[10%] sm:left-[18%]"
            style={{ transform: "rotate(-15deg)" }}
          />
          <Sparkle
            size={26}
            color="#ff6b6b"
            className="absolute top-6 right-[8%] sm:right-[15%]"
            style={{ transform: "rotate(10deg)" }}
          />
          <Squiggle
            width={70}
            color="#4d96ff"
            className="absolute top-14 right-[20%] sm:right-[28%] hidden sm:block"
          />

          <h1
            className="text-5xl sm:text-7xl font-bold tracking-tight leading-none text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-caveat)", fontWeight: 700 }}
          >
            Sketch Recognition
          </h1>

          <div className="flex justify-center mt-1">
            <Scribble width={220} />
          </div>

          <p className="text-[var(--foreground-muted)] mt-4 max-w-xl mx-auto leading-relaxed">
            Doodle something on the canvas and a small neural network will try
            to guess what it is — all running in your browser, no server.
          </p>
        </header>

        <div className="max-w-2xl mx-auto mb-8 sm:mb-10">
          <DrawingPrompt topPrediction={topPrediction} />
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] gap-10 lg:gap-12 items-start">
          <div className="flex flex-col items-center gap-6">
            <SketchCanvas onDraw={handleDraw} clearSignal={clearSignal} />
            <button
              onClick={handleClear}
              className="doodle-btn"
              type="button"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              Start over
            </button>
          </div>

          <div className="doodle-card p-6 sm:p-7 min-h-[280px] lg:sticky lg:top-6">
            {status === "loading" && (
              <div className="text-sm text-[var(--muted)]">
                Loading model…
              </div>
            )}
            {status === "error" && (
              <div
                className="text-sm font-medium"
                style={{ color: "var(--pop)" }}
              >
                Couldn&apos;t load the model. Check the browser console.
              </div>
            )}
            {status === "ready" && <PredictionBars predictions={predictions} />}
          </div>
        </div>

        <footer className="mt-20 text-sm text-[var(--muted)] text-center">
          Trained on 30 categories from{" "}
          <a
            href="https://github.com/googlecreativelab/quickdraw-dataset"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-2 underline-offset-2 text-[var(--foreground)] hover:text-[var(--pop-blue)]"
          >
            Google QuickDraw
          </a>
          . Built with PyTorch, Next.js and ONNX Runtime Web.
        </footer>
      </main>
    </div>
  );
}
