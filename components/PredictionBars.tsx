"use client";

import { CATEGORIES } from "@/lib/categories";

interface Props {
  predictions: Float32Array | null;
  topK?: number;
}

// Cartoon palette for non-top bars. Top is always yellow.
const BAR_COLORS = [
  "var(--highlight)",  // top
  "var(--pop)",        // coral
  "var(--pop-blue)",   // blue
  "var(--pop-mint)",   // mint
  "#c084fc",           // soft purple
];

export default function PredictionBars({ predictions, topK = 5 }: Props) {
  const items = computeTopK(predictions, topK);

  return (
    <div className="flex flex-col gap-5 w-full">
      <h2
        className="text-[var(--foreground)] m-0"
        style={{
          fontFamily: "var(--font-caveat)",
          fontWeight: 700,
          fontSize: "1.75rem",
          lineHeight: 1,
        }}
      >
        My guesses
      </h2>

      {items.length === 0 ? (
        <div className="text-sm text-[var(--foreground-muted)] py-2">
          Start drawing — I&apos;ll try to guess.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map(({ label, prob }, i) => (
            <Bar
              key={label}
              label={label}
              prob={prob}
              color={BAR_COLORS[i] ?? BAR_COLORS[BAR_COLORS.length - 1]}
              isTop={i === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Bar({
  label,
  prob,
  color,
  isTop,
}: {
  label: string;
  prob: number;
  color: string;
  isTop: boolean;
}) {
  const widthPct = Math.max(prob * 100, 2); // min 2% so a tiny fill is still visible
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-24 text-sm capitalize shrink-0"
        style={{
          fontWeight: isTop ? 700 : 500,
          color: isTop ? "var(--foreground)" : "var(--foreground-muted)",
        }}
      >
        {label}
      </div>

      {/* Track */}
      <div
        className="relative flex-1 h-5 overflow-hidden"
        style={{
          background: "var(--track)",
          border: "2px solid var(--border)",
          borderRadius: "999px",
        }}
      >
        {/* Fill — absolutely positioned to avoid border / overflow quirks */}
        <div
          className="absolute top-0 bottom-0 left-0 transition-all duration-200 ease-out"
          style={{
            width: `${widthPct}%`,
            background: color,
          }}
        />
      </div>

      <div
        className="w-10 text-sm tabular-nums text-right shrink-0"
        style={{
          fontWeight: isTop ? 700 : 500,
          color: isTop ? "var(--foreground)" : "var(--foreground-muted)",
        }}
      >
        {(prob * 100).toFixed(0)}%
      </div>
    </div>
  );
}

function computeTopK(predictions: Float32Array | null, topK: number) {
  if (!predictions || predictions.length === 0) return [];
  const arr = Array.from(predictions);
  const maxLogit = Math.max(...arr);
  const exps = arr.map((x) => Math.exp(x - maxLogit));
  const sum = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sum);
  return probs
    .map((prob, i) => ({ label: CATEGORIES[i], prob }))
    .sort((a, b) => b.prob - a.prob)
    .slice(0, topK);
}
