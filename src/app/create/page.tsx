"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AD_SIZES,
  STYLE_PRESETS,
  STYLE_KEYS,
  MAX_PROMPT_LENGTH,
  type AdSizeKey,
  type AdStyleKey,
} from "@/lib/constants";

type UploadPreview = {
  url: string;
  name: string;
  size: number;
};

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

const promptExamples = [
  "Vibrant spring campaign for eco-friendly sneakers with call-to-action and price badge",
  "Luxury fragrance launch featuring golden lighting and metropolitan skyline backdrop",
  "Minimalist skincare hero shot with clean typography and trust-building badges",
];

export default function CreateAdPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState(promptExamples[0]);
  const [size, setSize] = useState<AdSizeKey>("1080x1080");
  const [style, setStyle] = useState<AdStyleKey>("modern");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<UploadPreview | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "info" | "error"; message: string } | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (preview?.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  const handleSamplePrompt = useCallback(() => {
    const next = promptExamples[(promptExamples.indexOf(prompt) + 1) % promptExamples.length];
    setPrompt(next);
  }, [prompt]);

  const onFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setFile(selected);
    setPreview({
      url: URL.createObjectURL(selected),
      name: selected.name,
      size: selected.size,
    });
  }, [preview]);

  const currentSize = useMemo(() => AD_SIZES[size], [size]);
  const currentStyle = useMemo(() => STYLE_PRESETS[style], [style]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!file) {
        setStatus({ type: "error", message: "Upload a product image to continue." });
        return;
      }
      try {
        setIsSubmitting(true);
        setStatus({ type: "info", message: "Generating creative—this usually takes ~10s." });
        const formData = new FormData();
        formData.append("prompt", prompt);
        formData.append("size", size);
        formData.append("style", style);
        formData.append("productImage", file);

        const response = await fetch("/api/generate-ad", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          setStatus({
            type: "error",
            message: payload?.error ?? "Generation failed. Please try again.",
          });
          return;
        }

        const data = await response.json();
        router.push(`/preview/${data.id}`);
      } catch (error) {
        console.error("Generate ad request failed", error);
        setStatus({ type: "error", message: "Unexpected error. Please retry in a moment." });
      } finally {
        setIsSubmitting(false);
      }
    },
    [file, prompt, router, size, style],
  );

  const promptCharactersLeft = MAX_PROMPT_LENGTH - prompt.length;

  return (
    <main className="container layout-base">
      <header className="stack">
        <Link href="/" className="badge" style={{ width: "fit-content" }}>
          ← Back to overview
        </Link>
        <span className="tag">Creative Playground</span>
        <h1 className="section-title">Design your ad in minutes</h1>
        <p className="section-subtitle">
          Feed AdGen a concept, drop in your product imagery, and choose an aesthetic. We take care
          of compositing, typography balance, and export-ready framing for Facebook and Instagram.
        </p>
      </header>

      <form className="layout-section two-col" onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="stack">
          <div className="glass-card surface-content stack">
            <div className="flex-between">
              <h2 style={{ fontSize: "1.25rem" }}>Creative brief</h2>
              <button
                type="button"
                className="transparent-btn"
                onClick={handleSamplePrompt}
              >
                Shuffle example prompt
              </button>
            </div>
            <div className="input-group">
              <label htmlFor="prompt">Prompt</label>
              <textarea
                id="prompt"
                name="prompt"
                value={prompt}
                maxLength={MAX_PROMPT_LENGTH}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe the campaign you want to launch..."
                required
              />
              <span className="caption">{promptCharactersLeft} characters remaining</span>
            </div>

            <div className="divider" />

            <div className="input-group">
              <label>Ad size</label>
              <div className="chip-select">
                {(Object.keys(AD_SIZES) as AdSizeKey[]).map((key) => {
                  const preset = AD_SIZES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      className="chip-option"
                      data-active={size === key}
                      onClick={() => setSize(key)}
                    >
                      <span>{preset.label}</span>
                      <small className="caption">{preset.ratioLabel}</small>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="input-group">
              <label>Template style</label>
              <div className="card-grid">
                {STYLE_KEYS.map((key) => {
                  const preset = STYLE_PRESETS[key];
                  const active = style === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className="surface-sm"
                      style={{
                        borderRadius: "18px",
                        border: active ? `2px solid ${currentStyle.accent}` : "1px solid rgba(255,255,255,0.08)",
                        background: active
                          ? "rgba(108, 92, 255, 0.18)"
                          : "rgba(16, 24, 36, 0.55)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        gap: "0.4rem",
                        cursor: "pointer",
                        transition: "transform 0.2s ease",
                        transform: active ? "translateY(-4px)" : "translateY(0)",
                      }}
                      data-active={active}
                      onClick={() => setStyle(key)}
                    >
                      <span className="badge" style={{ background: "rgba(255,255,255,0.1)" }}>
                        {preset.label}
                      </span>
                      <p className="support-text" style={{ maxWidth: "26ch" }}>
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="glass-card surface-content stack">
            <div className="input-group">
              <label htmlFor="productImage">Product image</label>
              <label className="upload-dropzone" htmlFor="productImage">
                <span className="section-subtitle" style={{ fontSize: "1rem" }}>
                  Drag and drop a PNG or JPG
                </span>
                <p className="caption">Recommended: 1200px+ resolution with transparent or solid background.</p>
                <span className="caption">Maximum size: 8MB</span>
                <input
                  id="productImage"
                  name="productImage"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={onFileChange}
                  style={{ display: "none" }}
                  required
                />
              </label>
            </div>

            {preview && (
              <div className="upload-preview fade-enter">
                <Image
                  src={preview.url}
                  alt={preview.name}
                  width={640}
                  height={480}
                  style={{ objectFit: "cover", width: "100%", height: "auto" }}
                />
                <div className="surface-sm flex-between" style={{ alignItems: "center" }}>
                  <div className="stack-sm" style={{ gap: "0.25rem" }}>
                    <strong>{preview.name}</strong>
                    <span className="caption">{formatBytes(preview.size)}</span>
                  </div>
                  <button
                    type="button"
                    className="transparent-btn"
                    onClick={() => {
                      if (preview.url) URL.revokeObjectURL(preview.url);
                      setPreview(null);
                      setFile(null);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="stack">
          <div className="glass-card surface-content stack">
            <h2 style={{ fontSize: "1.15rem" }}>Session summary</h2>
            <div className="preview-meta">
              <div className="meta-grid">
                <div className="meta-row">
                  <span>Format</span>
                  <strong>{currentSize.label}</strong>
                </div>
                <div className="meta-row">
                  <span>Aspect</span>
                  <strong>{currentSize.ratioLabel}</strong>
                </div>
                <div className="meta-row">
                  <span>Template</span>
                  <strong>{currentStyle.label}</strong>
                </div>
              </div>
              <div className="divider" />
              <p className="support-text">
                AdGen blends text-to-image diffusion with targeted image-to-image styling to respect
                your product photography while elevating background, typography, and call-to-action
                badges.
              </p>
            </div>

            {status && (
              <div className={`status-banner ${status.type === "error" ? "error" : ""}`}>
                {status.message}
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Generating your ad…" : "Generate Ad"}
            </button>
            <p className="caption">
              By generating you agree that outputs are for promotional use and should be reviewed for
              compliance before launch.
            </p>
          </div>
        </aside>
      </form>
    </main>
  );
}
