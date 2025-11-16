import { notFound } from "next/navigation";
import { getAd, serializeAd } from "@/lib/adStore";
import { PreviewClient } from "./PreviewClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function PreviewPage({ params }: { params: { id: string } }) {
  const ad = getAd(params.id);
  if (!ad) {
    notFound();
  }

  const payload = serializeAd(ad);
  return <PreviewClient initialAd={payload} />;
}
