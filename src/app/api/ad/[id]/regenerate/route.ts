import { NextRequest, NextResponse } from "next/server";
import { getAd, updateAdImage } from "@/lib/adStore";
import { generateAdCreative } from "@/lib/adPipeline";

export const runtime = "nodejs";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const ad = getAd(params.id);
  if (!ad) {
    return NextResponse.json({ error: "Ad not found" }, { status: 404 });
  }

  let overridePrompt: string | null = null;
  try {
    const json = await request.json();
    if (json && typeof json.prompt === "string") {
      overridePrompt = json.prompt.trim();
    }
  } catch (error) {
    // Ignore malformed JSON bodies – regeneration can continue with stored prompt.
  }

  const prompt = overridePrompt && overridePrompt.length > 0 ? overridePrompt : ad.prompt;

  try {
    const creative = await generateAdCreative({
      prompt,
      size: ad.size,
      style: ad.style,
      productImage: ad.productImage,
    });

    const updated = updateAdImage(ad.id, creative.buffer, prompt);
    if (!updated) {
      return NextResponse.json({ error: "Unable to update ad." }, { status: 500 });
    }

    return NextResponse.json(
      {
        id: updated.id,
        prompt: updated.prompt,
        image: `data:image/png;base64,${creative.buffer.toString("base64")}`,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to regenerate ad", error);
    return NextResponse.json(
      { error: "Regeneration failed. Please try again." },
      { status: 500 },
    );
  }
}
