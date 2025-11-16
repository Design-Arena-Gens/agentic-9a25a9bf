import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { getAd, serializeAd } from "@/lib/adStore";

export const runtime = "nodejs";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const ad = getAd(params.id);
  if (!ad) {
    return NextResponse.json({ error: "Ad not found" }, { status: 404 });
  }

  const format = request.nextUrl.searchParams.get("format");
  const download = request.nextUrl.searchParams.get("download");

  if (format === "json") {
    return NextResponse.json(serializeAd(ad), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const filenameBase = ad.productFilename.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-") || "adgen";

  if (format === "jpg" || format === "jpeg") {
    const jpeg = await sharp(ad.imageBuffer)
      .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
      .toBuffer();
    const jpegArray = new Uint8Array(jpeg);
    return new NextResponse(jpegArray, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-store",
        ...(download ? { "Content-Disposition": `attachment; filename=adgen-${filenameBase}.jpg` } : {}),
      },
    });
  }

  const pngArray = new Uint8Array(ad.imageBuffer);

  return new NextResponse(pngArray, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
      ...(download ? { "Content-Disposition": `attachment; filename=adgen-${filenameBase}.png` } : {}),
    },
  });
}
