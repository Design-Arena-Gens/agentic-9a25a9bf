import sharp from "sharp";
import { randomUUID } from "crypto";
import {
  AD_SIZES,
  STYLE_PRESETS,
  type AdSizeKey,
  type AdStyleKey,
} from "./constants";

type PromptSegments = {
  headline: string;
  supporting: string;
};

const headlineMax = 62;
const supportingMax = 220;

function sanitizePrompt(prompt: string) {
  return prompt.replace(/\s+/g, " ").trim();
}

function truncate(value: string, max: number) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

function splitPrompt(prompt: string): PromptSegments {
  const clean = sanitizePrompt(prompt);
  if (!clean) {
    return {
      headline: "Launch scroll-stopping paid social ads instantly",
      supporting: "Blend your product shots with AI-powered layouts, typography, and backgrounds tuned for conversions.",
    };
  }

  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const headline = truncate(sentences[0] ?? clean, headlineMax);
  const supportingSeed = sentences.slice(1).join(" ") || clean;
  return {
    headline,
    supporting: truncate(supportingSeed, supportingMax),
  };
}

function wrapText(value: string, maxChars: number) {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function createBackgroundSvg(
  width: number,
  height: number,
  styleKey: AdStyleKey,
  promptSegments: PromptSegments,
) {
  const style = STYLE_PRESETS[styleKey];
  const headline = escapeXml(promptSegments.headline);
  const bodyLines = wrapText(promptSegments.supporting, 32).map((line) => escapeXml(line));
  const typographyYStart = height * 0.26;
  const bodyLineHeight = 34;

  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${style.gradientStart}" />
        <stop offset="100%" stop-color="${style.gradientEnd}" />
      </linearGradient>
      <linearGradient id="accentGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${style.accent}" stop-opacity="0.6" />
        <stop offset="100%" stop-color="${style.accentSecondary}" stop-opacity="0.35" />
      </linearGradient>
      <radialGradient id="glowGradient" cx="0.4" cy="0.3" r="0.9">
        <stop offset="0%" stop-color="${style.accent}" stop-opacity="0.55" />
        <stop offset="100%" stop-color="${style.background}" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="${width}" height="${height}" fill="${style.background}" rx="52" />
    <rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="46" fill="url(#bgGradient)" opacity="0.9" />
    <circle cx="${width * 0.72}" cy="${height * 0.28}" r="${Math.min(width, height) * 0.38}" fill="url(#glowGradient)" opacity="0.65" />
    <path d="M${width * 0.08} ${height * 0.15} Q${width * 0.35} ${height * 0.02} ${width * 0.58} ${height * 0.12} T${width * 0.88} ${height * 0.13} L${width * 0.88} ${height * 0.22} L${width * 0.08} ${height * 0.28} Z" fill="url(#accentGradient)" opacity="0.35" />
    <g transform="translate(${width * 0.09}, ${height * 0.18})">
      <rect width="148" height="36" rx="18" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.32)" />
      <text x="74" y="24" text-anchor="middle" font-family="'Inter','Segoe UI',sans-serif" font-size="14" fill="${style.textSecondary}" letter-spacing="0.22em">${style.label.toUpperCase()} STYLE</text>
    </g>
    <g transform="translate(${width * 0.09}, ${typographyYStart})">
      <text x="0" y="0" font-family="'Inter','Segoe UI',sans-serif" font-size="${Math.max(48, width * 0.045)}" font-weight="700" fill="${style.textPrimary}" letter-spacing="-0.02em">
        ${headline}
      </text>
      <g font-family="'Inter','Segoe UI',sans-serif" font-size="${Math.max(22, width * 0.022)}" fill="${style.textSecondary}" opacity="0.88">
        ${bodyLines
          .map(
            (line, index) =>
              `<text x="0" y="${bodyLineHeight * (index + 1) + 24}" letter-spacing="0.01em">${line}</text>`,
          )
          .join("\n")}
      </g>
    </g>
  </svg>
  `;

  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function createProductMask(width: number, height: number, accentColor: string) {
  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="maskGrad" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="${accentColor}" stop-opacity="0" />
      </linearGradient>
      <filter id="blur" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="40" />
      </filter>
    </defs>
    <ellipse cx="${width / 2}" cy="${height / 2}" rx="${width / 2}" ry="${height / 2.4}" fill="url(#maskGrad)" filter="url(#blur)" />
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function createProductShadow(width: number, height: number) {
  const shadowWidth = Math.round(width * 1.1);
  const shadowHeight = Math.round(height * 0.35);
  const svg = `
  <svg width="${shadowWidth}" height="${shadowHeight}" viewBox="0 0 ${shadowWidth} ${shadowHeight}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="shadowGrad" cx="0.5" cy="0.5" r="0.55">
        <stop offset="0%" stop-color="rgba(0,0,0,0.45)" />
        <stop offset="100%" stop-color="rgba(0,0,0,0)" />
      </radialGradient>
    </defs>
    <ellipse cx="${shadowWidth / 2}" cy="${shadowHeight / 2}" rx="${shadowWidth / 2}" ry="${shadowHeight / 2}" fill="url(#shadowGrad)" />
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function prepareProductImage(
  buffer: Buffer,
  targetWidth: number,
  targetHeight: number,
) {
  const base = sharp(buffer).rotate();
  const resized = base
    .resize(Math.round(targetWidth), Math.round(targetHeight), {
      fit: "inside",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      withoutEnlargement: true,
    })
    .png({ quality: 100 });
  const productBuffer = await resized.toBuffer();
  const metadata = await sharp(productBuffer).metadata();
  return {
    buffer: productBuffer,
    width: metadata.width ?? Math.round(targetWidth),
    height: metadata.height ?? Math.round(targetHeight),
  };
}

export async function generateAdCreative(options: {
  prompt: string;
  size: AdSizeKey;
  style: AdStyleKey;
  productImage: Buffer;
}) {
  const { prompt, size, style, productImage } = options;
  const sizePreset = AD_SIZES[size];
  const promptSegments = splitPrompt(prompt);
  const [backgroundBuffer, product] = await Promise.all([
    createBackgroundSvg(sizePreset.width, sizePreset.height, style, promptSegments),
    prepareProductImage(
      productImage,
      sizePreset.width * 0.46,
      sizePreset.height * 0.62,
    ),
  ]);

  const stylePreset = STYLE_PRESETS[style];
  const mask = await createProductMask(
    Math.round(product.width * 1.35),
    Math.round(product.height * 1.6),
    stylePreset.accent,
  );
  const shadow = await createProductShadow(product.width, product.height);

  const productLeft = Math.round(sizePreset.width * 0.58 - product.width / 2);
  const productTop = Math.round(sizePreset.height * 0.52 - product.height / 2);

  const maskLeft = productLeft - Math.round(product.width * 0.18);
  const maskTop = productTop - Math.round(product.height * 0.25);
  const shadowLeft = productLeft - Math.round(product.width * 0.05);
  const shadowTop = productTop + Math.round(product.height * 0.75);

  const composite = await sharp(backgroundBuffer)
    .composite([
      {
        input: mask,
        left: Math.max(maskLeft, 0),
        top: Math.max(maskTop, 0),
        blend: "screen",
      },
      {
        input: shadow,
        left: Math.max(shadowLeft, 0),
        top: Math.min(shadowTop, sizePreset.height - Math.round(product.height * 0.15)),
        blend: "multiply",
      },
      {
        input: product.buffer,
        left: Math.max(productLeft, 0),
        top: Math.max(productTop, Math.round(sizePreset.height * 0.22)),
      },
    ])
    .png({ quality: 100 })
    .toBuffer();

  return {
    id: randomUUID(),
    buffer: composite,
    width: sizePreset.width,
    height: sizePreset.height,
  };
}
