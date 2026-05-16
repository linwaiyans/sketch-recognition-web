"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

interface Props {
  topPrediction?: string | null;
}

export default function DrawingPrompt({ topPrediction }: Props) {
  const [target, setTarget] = useState<string>("");

  const newTarget = () => {
    let idx = Math.floor(Math.random() * CATEGORIES.length);
    if (CATEGORIES[idx] === target) {
      idx = (idx + 1) % CATEGORIES.length;
    }
    setTarget(CATEGORIES[idx]);
  };

  useEffect(() => {
    newTarget();
    // Intentional one-shot
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const matched = !!topPrediction && topPrediction === target;

  return (
    <div className="doodle-card flex flex-wrap items-center gap-4 px-6 py-5">
      <span
        className="text-[var(--foreground-muted)]"
        style={{ fontFamily: "var(--font-caveat)", fontSize: "1.5rem" }}
      >
        Try drawing a
      </span>

      <span
        className="highlight-mark capitalize text-[var(--foreground)]"
        style={{
          fontFamily: "var(--font-caveat)",
          fontWeight: 700,
          fontSize: "clamp(2rem, 5vw, 3rem)",
          lineHeight: 1,
        }}
      >
        {target || "..."}
      </span>

      {matched && (
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold"
          style={{
            background: "var(--pop-mint)",
            border: "2px solid var(--border)",
            color: "var(--border)",
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Got it!
        </span>
      )}

      <button
        onClick={newTarget}
        className="doodle-btn doodle-btn--ghost ml-auto"
        type="button"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v5h5" />
        </svg>
        New word
      </button>
    </div>
  );
}
