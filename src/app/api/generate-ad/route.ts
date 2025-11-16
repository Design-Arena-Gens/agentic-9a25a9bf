import { NextResponse } from "next/server";
import {
  AD_SIZES,
  STYLE_PRESETS,
  MAX_PROMPT_LENGTH,
  MAX_FILE_SIZE_BYTES,
  type AdSizeKey,
  type AdStyleKey,
} from "@/lib/constants";
import { generateAdCreative } from "@/lib/adPipeline";
import { saveAd } from "@/lib/adStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const prompt = (formData.get("prompt") as string | null)?.trim();
    const size = formData.get("size") as AdSizeKey | null;
    const style = formData.get("style") as AdStyleKey | null;
    const productImage = formData.get("productImage");

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 422 });
    }

    if (prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json(
        { error: `Prompt is too long. Maximum length is ${MAX_PROMPT_LENGTH} characters.` },
        { status: 422 },
      );
    }

    if (!size || !(size in AD_SIZES)) {
      return NextResponse.json({ error: "Unsupported ad size." }, { status: 422 });
    }

    if (!style || !(style in STYLE_PRESETS)) {
      return NextResponse.json({ error: "Unsupported style." }, { status: 422 });
    }

    if (!(productImage instanceof File)) {
      return NextResponse.json({ error: "Product image is missing." }, { status: 422 });
    }

    if (productImage.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Product image is too large. Maximum size is 8MB." },
        { status: 413 },
      );
    }

    const buffer = Buffer.from(await productImage.arrayBuffer());

    try {
      await import("sharp").then(({ default: sharp }) => sharp(buffer).metadata());
    } catch (error) {
      console.error("Product image validation failed", error);
      return NextResponse.json({ error: "Product image could not be processed." }, { status: 415 });
    }

    const creative = await generateAdCreative({
      prompt,
      size,
      style,
      productImage: buffer,
    });

    const record = saveAd({
      id: creative.id,
      prompt,
      size,
      style,
      imageBuffer: creative.buffer,
      productImage: buffer,
      productFilename: productImage.name ?? "upload.png",
    });

    return NextResponse.json(
      {
        id: record.id,
        image: `data:image/png;base64,${creative.buffer.toString("base64")}`,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Failed to generate ad", error);
    return NextResponse.json(
      { error: "We hit a snag while generating the ad. Please try again." },
      { status: 500 },
    );
  }
}
