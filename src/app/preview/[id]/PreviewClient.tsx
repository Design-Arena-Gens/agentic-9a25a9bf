"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AD_SIZES,
  STYLE_PRESETS,
  MAX_PROMPT_LENGTH,
  type AdSizeKey,
  type AdStyleKey,
} from "@/lib/constants";

type PreviewPayload = {
  id: string;
  prompt: string;
  sizeKey: AdSizeKey;
  sizeLabel: string;
  styleKey: AdStyleKey;
  styleLabel: string;
  createdAt: string;
  image: string;
};

type StatusState = { type: "info" | "error"; message: string } | null;

export function PreviewClient({ initialAd }: { initialAd: PreviewPayload }) {
  const [image, setImage] = useState(initialAd.image);
  const [prompt, setPrompt] = useState(initialAd.prompt);
  const [status, setStatus] = useState<StatusState>(null);
  const [isLoading, setIsLoading] = useState(false);

  const sizePreset = useMemo(() => AD_SIZES[initialAd.sizeKey], [initialAd.sizeKey]);
  const stylePreset = useMemo(() => STYLE_PRESETS[initialAd.styleKey], [initialAd.styleKey]);

  const handleRegenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setStatus({ type: "error", message: "Enter a prompt before regenerating." });
      return;
    }
    try {
      setIsLoading(true);
      setStatus({ type: "info", message: "Rebuilding creative with your latest prompt..." });
      const response = await fetch(`/api/ad/${initialAd.id}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setStatus({
          type: "error",
          message: payload?.error ?? "Regeneration failed. Try again in a moment.",
        });
        return;
      }

      const data = await response.json();
      setImage(data.image);
      setStatus({ type: "info", message: "Fresh creative ready to download." });
    } catch (error) {
      console.error("Regeneration request failed", error);
      setStatus({ type: "error", message: "Unexpected error while regenerating." });
    } finally {
      setIsLoading(false);
    }
  }, [initialAd.id, prompt]);

  return (
    <main className="container layout-base">
      <header className="flex-between">
        <div className="stack-sm">
          <Link href="/create" className="badge" style={{ width: "fit-content" }}>
            ← New ad
          </Link>
          <h1 className="section-title" style={{ fontSize: "2.6rem" }}>
            Preview &amp; export
          </h1>
          <p className="support-text">
            Your creative is ready in {sizePreset.label.toLowerCase()} format. Save assets or iterate on
            the prompt to explore new compositions.
          </p>
        </div>
        <div className="preview-meta" style={{ maxWidth: "320px" }}>
          <h3>Ad details</h3>
          <div className="meta-grid">
            <div className="meta-row">
              <span>Size</span>
              <strong>{initialAd.sizeLabel}</strong>
            </div>
            <div className="meta-row">
              <span>Template</span>
              <strong>{initialAd.styleLabel}</strong>
            </div>
            <div className="meta-row">
              <span>Generated</span>
              <strong>{new Date(initialAd.createdAt).toLocaleString()}</strong>
            </div>
          </div>
        </div>
      </header>

      <section className="layout-section two-col">
        <div className="stack">
          <div className="ad-preview-frame">
            <div className="ad-preview-canvas">
              <Image
                src={image}
                alt="Generated ad preview"
                width={sizePreset.width}
                height={sizePreset.height}
                unoptimized
                style={{ width: "100%", height: "auto" }}
              />
            </div>
          </div>
          <div className="preview-actions">
            <a
              className="btn-primary"
              href={`/api/ad/${initialAd.id}?format=png&download=1`}
              download
            >
              Download PNG
            </a>
            <a
              className="btn-secondary"
              href={`/api/ad/${initialAd.id}?format=jpg&download=1`}
              download
            >
              Download JPG
            </a>
            <button className="transparent-btn" type="button" onClick={handleRegenerate} disabled={isLoading}>
              {isLoading ? "Regenerating…" : "Regenerate"}
            </button>
          </div>
        </div>

        <aside className="glass-card surface-content stack">
          <div className="input-group">
            <label htmlFor="prompt">Prompt</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              maxLength={MAX_PROMPT_LENGTH}
              className="fade-enter"
            />
            <span className="caption">{MAX_PROMPT_LENGTH - prompt.length} characters remaining</span>
          </div>
          {status && (
            <div className={`status-banner ${status.type === "error" ? "error" : ""}`}>
              {status.message}
            </div>
          )}
          <div className="stack-sm">
            <h2 style={{ fontSize: "1.1rem" }}>Style cues</h2>
            <p className="support-text">
              {stylePreset.description}
            </p>
            <div className="flex gap-sm flex-wrap">
              <span className="badge">{stylePreset.badge}</span>
              <span className="badge">Aspect {sizePreset.ratioLabel}</span>
            </div>
          </div>

          <p className="caption">
            Tip: iterate on tone of voice in the prompt—AdGen keeps your product cutout untouched while
            reimagining the staging, background, and typography system.
          </p>
        </aside>
      </section>
    </main>
  );
}
