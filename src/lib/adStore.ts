import { AD_SIZES, STYLE_PRESETS, type AdSizeKey, type AdStyleKey } from "./constants";

export type StoredAd = {
  id: string;
  prompt: string;
  size: AdSizeKey;
  style: AdStyleKey;
  imageBuffer: Buffer;
  createdAt: Date;
  productImage: Buffer;
  productFilename: string;
};

const adStore = new Map<string, StoredAd>();

export function saveAd(ad: Omit<StoredAd, "createdAt"> & { createdAt?: Date }) {
  const record: StoredAd = { ...ad, createdAt: ad.createdAt ?? new Date() };
  adStore.set(record.id, record);
  return record;
}

export function getAd(id: string) {
  return adStore.get(id) ?? null;
}

export function updateAdImage(id: string, imageBuffer: Buffer, prompt?: string) {
  const existing = adStore.get(id);
  if (!existing) return null;
  const updated: StoredAd = {
    ...existing,
    imageBuffer,
    prompt: prompt ?? existing.prompt,
    createdAt: new Date(),
  };
  adStore.set(id, updated);
  return updated;
}

export function serializeAd(ad: StoredAd) {
  const size = AD_SIZES[ad.size];
  const style = STYLE_PRESETS[ad.style];
  return {
    id: ad.id,
    prompt: ad.prompt,
    sizeKey: ad.size,
    sizeLabel: `${size.label} (${size.width}×${size.height})`,
    styleKey: ad.style,
    styleLabel: style.label,
    createdAt: ad.createdAt.toISOString(),
    image: `data:image/png;base64,${ad.imageBuffer.toString("base64")}`,
  };
}
